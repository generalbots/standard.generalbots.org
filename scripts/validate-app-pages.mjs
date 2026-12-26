#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/app-pages.json'), 'utf8'));
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/app-catalog.json'), 'utf8'));
const guideCopy = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/app-guide-copy.json'), 'utf8'));
const figures = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/workflow-figures.json'), 'utf8'));
const entries = new Map(catalog.apps.map(entry => [entry.id, entry]));
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const LANGS = ['en', 'pt', 'es', 'fr', 'de', 'ja', 'zh-cn', 'it', 'ko', 'ru'];
const catalogs = Object.fromEntries(LANGS.map((lang) => [lang, JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', `${lang}.json`), 'utf8'))]));
const en = catalogs.en;
const errors = [];
const warnings = [];
const requiredSections = ['overview', 'capabilities', 'settings', 'compare', 'related', 'faq'];
const forbiddenCopy = [/\b401\b/, /\bsynthetic\b/i, /\bsource audit/i, /\bBotBook\b/, /desktop shell/i, /\bObserved\s+\d{4}/, /Evidence index/i, /direct-fragment bootstrap|marketing pages translate|invented cross-app integration/i];
const knownRoutes = new Set(['/hosting/', '/apps/', '/contact/', '/privacy/', '/terms/', '/security/', '/general-bots/']);
let totalKeys = 0;
let totalLinks = 0;
let redirects = 0;
const guides = new Set();

function error(app, message) { errors.push(`${app || 'global'}: ${message}`); }
function warning(app, message) { warnings.push(`${app || 'global'}: ${message}`); }

for (const app of DATA.apps) {
  const file = path.join(ROOT, app.id, 'index.html');
  if (!fs.existsSync(file)) { error(app.id, 'page is missing'); continue; }
  const html = fs.readFileSync(file, 'utf8');
  const entry = entries.get(app.id);
  const ownUrl = `https://standard.generalbots.org/${app.id}/`;
  if (html.includes('name="robots" content="noindex, follow"')) {
    redirects += 1;
    const target = catalog.redirects[app.id] || entry?.comparison || entry?.reference;
    if (!target || !html.includes(`http-equiv="refresh" content="0; url=${target}"`)) error(app.id, 'redirect target differs from catalog');
    if (sitemap.includes(`<loc>${ownUrl}</loc>`)) error(app.id, 'redirect appears in the sitemap');
    continue;
  }
  if (!entry) { error(app.id, 'missing Rust registry entry'); continue; }
  if (!sitemap.includes(`<loc>${ownUrl}</loc>`)) error(app.id, 'guide is missing from sitemap');
  guides.add(app.id);
  const h1 = [...html.matchAll(/<h1\b/g)].length;
  if (h1 !== 1) error(app.id, `expected one h1, found ${h1}`);
  for (const id of requiredSections) {
    if (!new RegExp(`id="${id}"`).test(html)) error(app.id, `missing section #${id}`);
  }
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const duplicate = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (duplicate.length) error(app.id, `duplicate ids: ${[...new Set(duplicate)].join(', ')}`);
  if (!/<main\b/.test(html)) error(app.id, 'missing main landmark');
  if (!/rel="canonical"/.test(html)) error(app.id, 'missing canonical');
  if (!/application\/ld\+json/.test(html)) error(app.id, 'missing JSON-LD');
  const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (jsonLd) {
    try { JSON.parse(jsonLd[1]); } catch (e) { error(app.id, `invalid JSON-LD: ${e.message}`); }
  }
  if (/<script[^>]+src="https?:/i.test(html)) error(app.id, 'external script');
  if (/<link[^>]+rel="stylesheet"[^>]+href="https?:/i.test(html)) error(app.id, 'external stylesheet');
  for (const [, key] of html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)) {
    totalKeys += 1;
    for (const lang of LANGS) if (!(key in catalogs[lang])) error(app.id, `${lang} missing i18n key ${key}`);
  }
  for (const [, spec] of html.matchAll(/data-i18n-attr="([^"]+)"/g)) {
    for (const pair of spec.split(',')) {
      const parts = pair.split(':');
      const key = parts.slice(1).join(':').trim();
      if (key) for (const lang of LANGS) if (!(key in catalogs[lang])) error(app.id, `${lang} missing attr key ${key}`);
    }
  }
  for (const [, src] of html.matchAll(/<img[^>]+src="([^"]+)"/g)) {
    if (src.startsWith('/') && !fs.existsSync(path.join(ROOT, src.replace(/^\//, '')))) error(app.id, `missing image ${src}`);
  }
  for (const [, href] of html.matchAll(/<a\b[^>]*href="([^"]+)"/g)) {
    totalLinks += 1;
    if (href === '#') error(app.id, 'placeholder link #');
    if (href.startsWith('/') && !href.startsWith('#') && !href.startsWith('/img/')) {
      const clean = href.split('#')[0].split('?')[0];
      if (clean === '/') continue;
      if (knownRoutes.has(clean)) continue;
      const candidate = path.join(ROOT, clean.replace(/^\//, ''), 'index.html');
      const direct = path.join(ROOT, clean.replace(/^\//, ''));
      if (!fs.existsSync(candidate) && !fs.existsSync(direct)) error(app.id, `broken internal link ${href}`);
    }
  }
  for (const pattern of forbiddenCopy) {
    if (pattern.test(html)) error(app.id, `developer-facing copy remains: ${pattern}`);
  }
}

// Catalog parity and English leakage in translated values.
const keys = Object.keys(en);
// Translate surrounding copy, but keep channel brands and Rust crate identifiers intact.
const channelNames = [
  'home.channel_google_chat', 'home.channel_teams', 'home.channel_slack', 'home.channel_telegram',
  'home.channel_instagram', 'home.microsoft_teams', 'home.whatsapp', 'home.whatsapp_business',
];
const crateNames = keys.filter(key => /^integrations\.bot[a-z0-9]+$/.test(key) && key === 'integrations.' + en[key]);
const technicalNames = [...channelNames, ...crateNames];
const assistantKeys = keys.filter(key => key.startsWith('assistants.'));
const assistantTerms = /Alexa Skills Kit|Alexa|ChatGPT|OpenAI|OAuth|Vault|IntentRequest|Copilot Studio|SharePoint|TX-8[12]|120|240/g;
const pageKeys = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/app-page-keys.json'), 'utf8')).keys);
for (const [id, { caption, stages }] of Object.entries(figures)) {
  const prefix = 'standard.figure_' + id.replaceAll('-', '_');
  const labels = [['caption', caption], ...stages.map(([, label], i) => [i, label])];
  for (const [suffix, label] of labels) {
    const key = `${prefix}_${suffix}`;
    if (!label.trim() || en[key] !== label) error(id, `diagram text and English catalog disagree for ${key}`);
  }
}
for (const lang of LANGS) {
  const catalog = catalogs[lang];
  const missing = keys.filter((key) => !(key in catalog));
  const blank = keys.filter(key => key in catalog && !catalog[key]?.trim());
  const extra = Object.keys(catalog).filter((key) => !(key in en));
  if (missing.length) error('catalog', `${lang} missing ${missing.length} keys (${missing.slice(0, 3).join(', ')})`);
  if (blank.length) error('catalog', `${lang} has ${blank.length} blank translations (${blank.slice(0, 3).join(', ')})`);
  for (const key of technicalNames) {
    if (catalog[key] !== en[key]) error('catalog', `${lang} changed the technical name in ${key}`);
  }
  for (const key of assistantKeys) {
    for (const term of en[key].match(assistantTerms) || []) {
      if (!catalog[key]?.includes(term)) error('catalog', `${lang} lost ${term} in ${key}`);
    }
    if (lang !== 'en' && en[key].length > 40 && catalog[key] === en[key]) {
      error('catalog', `${lang} still English in ${key}`);
    }
  }
  if (extra.length) error('catalog', `${lang} has ${extra.length} extra keys`);
  if (catalog['apppages.products.feature_price-lists']?.toLowerCase() !== catalog['apppages.products.group_pricing']?.toLowerCase()) {
    error('products', `${lang} price list labels differ between the heading and capability`);
  }
  if (!catalog['apppages.products.chat_prompt']?.includes('SKU')) error('products', `${lang} lost SKU in the catalog prompt`);
  if (!catalog['apppages.drive.sample_changed_result']?.includes('20')) error('drive', `${lang} lost version history limit`);
  for (const term of ['BASIC', '.bas']) {
    if (!catalog['standard.catalog_extra_designer']?.includes(term)) error('designer', `${lang} missing ${term} in the directory`);
  }
  if (!catalog['apppages.paper.feature_menu']?.includes('/')) error('paper', `${lang} missing slash command`);
  // Each wording intentionally changes only the commitment, never the delivery date.
  const deliveryDate = new Intl.DateTimeFormat(lang, { month: 'long', day: 'numeric', timeZone: 'UTC' })
    .format(new Date('2000-05-16')).replace(/\s/g, '');
  for (const key of ['sample_original_result', 'sample_promise_result', 'sample_estimate_result', 'chat_prompt']) {
    if (!catalog['apppages.paper.' + key]?.replace(/\s/g, '').includes(deliveryDate)) {
      error('paper', `${lang} lost the delivery date in ${key}`);
    }
  }
  for (const step of ['load', 'check']) {
    if (!catalog[`apppages.automations.sample_${step}_result`]?.includes('D-104')) {
      error('automations', `${lang} missing shipment D-104 in ${step}`);
    }
  }
  for (const [id, term] of [['database', 'SQL'], ['database', 'CSV'], ['plugins', 'JSON'], ['desktop', 'VNC']]) {
    if (!catalog['standard.catalog_extra_' + id]?.includes(term)) error(id, `${lang} missing ${term}`);
  }
  if (!catalog['apppages.crm.hero_lead']?.includes('XRM')) error('crm', `${lang} missing XRM launcher name in the guide introduction`);
  for (const [sample, feature] of [['reply', 'reply'], ['all', 'reply-all'], ['forward', 'forward']]) {
    if (catalog['apppages.mail.sample_' + sample] !== catalog['apppages.mail.feature_' + feature]) {
      error('mail', `${lang} inconsistent action name for ${feature} in the recipient example`);
    }
  }
  for (const id of guides) {
    const names = new Set([en[`apps.${id}.title`], guideCopy[id].launcherName || entries.get(id).title]);
    const fields = [`apps.${id}.hero_title`, `apppages.${id}.meta_title`,
      `apppages.${id}.faq_status_q`, `apppages.${id}.faq_selfhost_q`];
    for (const key of fields) {
      for (const name of names) {
        if (!catalog[key]?.includes(name)) error(id, `${lang} must retain the app name "${name}" in ${key}`);
      }
    }
  }
  for (const key of pageKeys) {
    const source = en[key] || '';
    if (key.includes('.feature_')) {
      for (const term of source.match(/\b(?:PNG|SVG|PDF|JSON|Git|CSV|SQL|HTML|PIX|Boleto|SLA|iCal)\b/g) || []) {
        if (!catalog[key]?.includes(term)) error('catalog', `${lang} lost technical term ${term} in ${key}`);
      }
    }
    const tokens = source.match(/%[A-Za-z_]+%/g) || [];
    for (const token of tokens) {
      if (!String(catalog[key] || '').includes(token)) error('catalog', `${lang} lost placeholder ${token} in ${key}`);
    }
    if (lang !== 'en' && source.length > 50 && catalog[key] === source && /[A-Za-z]{4}/.test(source)) {
      error('catalog', `${lang} still English in ${key}`);
    }
  }
}

const directory = fs.readFileSync(path.join(ROOT, 'apps/index.html'), 'utf8');
const photos = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/app-photos.json'), 'utf8'));
for (const id of Object.keys(photos.cards)) {
  if (!entries.has(id)) error(id, 'photo override without a directory entry');
}
for (const id of ['clock-widget', 'preview', ...Object.keys(catalog.redirects)]) {
  if (entries.has(id)) error(id, 'retired or embedded tool listed as a separate app');
}
if (entries.get('events')?.category !== 'system' || entries.get('events')?.title !== 'Event stream (Admin)') {
  error('events', 'expected the administrative event stream');
}
if (entries.get('crm')?.launcherId !== 'xrm') error('crm', 'expected XRM launcher alias');
for (const name of [photos.default, ...Object.values(photos.categories), ...Object.values(photos.cards)]) {
  if (!fs.existsSync(path.join(ROOT, 'img/standard/thumbs', name + '.webp'))) error('directory', `missing thumbnail ${name}`);
}
for (const lang of LANGS) {
  const page = lang === 'en' ? directory : fs.readFileSync(path.join(ROOT, 'intl', lang, 'apps/index.html'), 'utf8');
  const cards = [...page.matchAll(/<a class="st-directory-card"[^>]*>([\s\S]*?)<\/a>/g)];
  if (cards.length !== catalog.apps.length) error('directory', `${lang} missing app cards`);
  for (const { id } of catalog.apps) {
    const aliases = catalogs[lang]['standard.catalog_search_' + id];
    if (aliases && !page.includes(`data-aliases="${aliases}"`)) error(id, `${lang} missing localized search terms`);
  }
  for (const [topic, ids] of [['time', ['clock', 'timer', 'timeclock']], ['retail', ['products', 'pos', 'retail']], ['files', ['drive', 'photos', 'recycle']]]) {
    for (const id of ids) {
      if (!page.includes(`/${topic}-tools.svg#${id}`) || !page.includes(`data-i18n="standard.${topic}_example_${id}"`)) {
        error('directory', `${lang} incomplete ${topic} comparison for ${id}`);
      }
    }
  }
  for (const term of ['NF-e', 'NFS-e', 'CT-e']) {
    if (!catalogs[lang]['standard.catalog_extra_tax']?.includes(term)) error('directory', `${lang} lost ${term}`);
  }
  if (!catalogs[lang]['standard.retail_example_products']?.includes('SKU')) error('directory', `${lang} lost SKU`);
  for (const [, card] of cards) {
    const image = card.match(/<img class="st-directory-photo"[^>]*>/)?.[0] || '';
    const src = image.match(/ src="([^"]+)"/)?.[1];
    const fallback = image.match(/ data-fallback="([^"]+)"/)?.[1];
    if (!src || !fallback || src === fallback || !image.includes('alt=""') || !image.includes('loading="lazy"')) {
      error('directory', `${lang} invalid preview or fallback for ${card.match(/<strong[^>]*>(.*?)<\/strong>/)?.[1]}`);
    }
    for (const file of [src, fallback].filter(Boolean)) {
      if (!fs.existsSync(path.join(ROOT, file))) error('directory', `${lang} missing ${file}`);
      const credit = photos.photographs[path.basename(file, '.webp')];
      if (credit && !page.includes(credit.source)) error('directory', `${lang} missing photo credit for ${file}`);
    }
  }
}
const directoryLinks = [...directory.matchAll(/class="st-directory-card" href="([^"]+)"/g)].map(match => match[1]);
if (directoryLinks.length !== catalog.apps.length) error('directory', 'card count differs from Rust registry');
for (const entry of catalog.apps) {
  const target = guides.has(entry.id) ? `/${entry.id}/` : (entry.comparison || entry.reference);
  if (!directoryLinks.includes(target)) error(entry.id, 'directory target is missing');
}
for (const [, key] of directory.matchAll(/data-i18n="([^"]+)"/g)) {
  for (const lang of LANGS) {
    if (!catalogs[lang][key]?.trim()) error('directory', `${lang} missing ${key}`);
    if (lang !== 'en' && /^standard\.(catalog_extra_|(?:time|retail|files)_(?:example_|compare))/.test(key) && catalogs[lang][key] === en[key]) {
      error('directory', `${lang} still English in ${key}`);
    }
    if (/^apps\.[\w-]+\.title$/.test(key) && catalogs[lang][key] !== en[key]) {
      error('directory', `${lang} must keep the app name ${en[key]} for ${key}`);
    }
  }
}
console.log(`validated guides=${guides.size} redirects=${redirects} catalog_entries=${catalog.apps.length} languages=${LANGS.length} i18n_refs=${totalKeys} links=${totalLinks}`);
console.log(`catalog_keys=${keys.length} warnings=${warnings.length} errors=${errors.length}`);
if (warnings.length) console.log(`warnings:\n${warnings.slice(0, 20).join('\n')}`);
if (errors.length) {
  console.error(`errors:\n${errors.slice(0, 80).join('\n')}`);
  process.exit(1);
}
