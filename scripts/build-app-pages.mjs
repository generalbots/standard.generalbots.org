#!/usr/bin/env node
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { appExample } from './app-examples.mjs';
import { figure } from './workflow-figure.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// The production proxy marks stylesheets immutable for a year.
function assetVersion(file) {
  return createHash('sha256').update(fs.readFileSync(path.join(ROOT, file))).digest('hex').slice(0, 12);
}
const appStyleVersion = assetVersion('css/app-page.css');
const appScriptVersion = assetVersion('js/app-page.js');
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/app-pages.json'), 'utf8'));
const CATALOG = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/app-catalog.json'), 'utf8'));
const guideCopy = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/app-guide-copy.json'), 'utf8'));
const photos = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/app-photos.json'), 'utf8'));
const thumbnail = name => `/img/standard/thumbs/${name}.webp`;
function cardPhotos(entry) {
  const preferred = photos.cards[entry.id] || entry.id;
  const category = photos.categories[entry.category];
  const choices = [...new Set([preferred, category, photos.default])]
    .filter(name => name && fs.existsSync(path.join(ROOT, thumbnail(name))));
  if (!choices.length) throw new Error(`Missing default directory image for ${entry.id}`);
  return choices;
}

function photoCredits(names) {
  const sources = [...new Set(names)].map(name => photos.photographs[name]).filter(Boolean);
  if (!sources.length) return '';
  const links = sources.map(item => `<a href="${esc(item.source)}">${esc(item.title)}</a>`);
  return `<details class="photo-credits"><summary data-i18n="standard.photo_credits">Photo credits</summary><p>#WOCinTech Chat · <a rel="license" href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a> · ${links.join(' · ')}</p></details>`;
}
const entriesById = new Map(CATALOG.apps.map(entry => [entry.id, entry]));
const guideIds = new Set(Object.keys(guideCopy));
const guidePages = new Map(DATA.apps.filter(app => guideIds.has(app.id)).map(app => [app.id, app]));
// Retain established guide names when the launcher uses a different label.
// XRM is the CRM launcher in generalbots 4836f842 (botserver/src/apps/registry/entries.rs).
function guideName(app) {
  const launcher = guideCopy[app.id]?.launcherName || entriesById.get(app.id).title;
  return app.title === launcher ? app.title : app.title + ' (' + launcher + ')';
}
function appLink(entry) {
  return guidePages.has(entry.id) ? `/${entry.id}/` : entry.comparison || entry.reference;
}
// Search the current destination under the former launcher names too.
const formerNames = {
  clock: 'Clock Widget clock-widget',
  meet: 'Minutes',
  drive: 'File Preview',
  integrations: 'Banking',
  campaigns: 'Message Templates',
};

const EN_PATH = path.join(ROOT, 'lang/en.json');
const EN = JSON.parse(fs.readFileSync(EN_PATH, 'utf8'));
const LANGS = ['pt', 'es', 'fr', 'de', 'ja', 'zh-cn', 'it', 'ko', 'ru'];

const COMMON = {
  'app_page.interface': 'Interface guide',
  'app_page.with_chat': 'Work with Chat',
  'app_page.skip': 'Skip to app content',
  'app_page.breadcrumb_home': 'Home',
  'app_page.breadcrumb_apps': 'Apps',
  'app_page.category': 'Category',
  'app_page.status': 'Support status',
  'app_page.capabilities': 'Capabilities',
  'app_page.suite_route': 'Suite route',
  'app_page.owner': 'Owner',
  'app_page.supported': 'Supported',
  'app_page.preview': 'Preview',
  'app_page.alpha': 'Alpha',
  'app_page.cta_deploy': 'Deploy General Bots',
  'app_page.cta_guide': 'Read the guide',
  'app_page.cta_compare': 'Compare capabilities',
  'app_page.inspect_source': 'Inspect the source ↗',
  'app_page.breadcrumb': 'Breadcrumb',
  'app_page.hero_alt': 'Suite interface for this app',
  'app_page.source_verified': 'Source audited %date% · product %product% · site %site%',
  'app_page.source_audited': 'Source audited',
  'app_page.product_label': 'product',
  'app_page.site_label': 'site',
  'app_page.on_this_page': 'On this page',
  'app_page.nav_overview': 'Overview',
  'app_page.nav_screens': 'Screens',
  'app_page.nav_capabilities': 'Capabilities',
  'app_page.nav_workflows': 'Workflows',
  'app_page.nav_settings': 'Settings',
  'app_page.nav_api': 'API',
  'app_page.nav_access': 'Accessibility',
  'app_page.nav_mobile': 'Mobile',
  'app_page.nav_limits': 'Limits',
  'app_page.nav_compare': 'Evaluation',
  'app_page.nav_related': 'Related',
  'app_page.nav_faq': 'FAQ',
  'app_page.overview_kicker': 'Product profile',
  'app_page.overview_title': 'What this app is',
  'app_page.overview_lead': 'The app’s role in the suite, who it serves and what it helps teams do.',
  'app_page.audience_title': 'Who it is for',
  'app_page.audience_ops': 'Operations and delivery teams',
  'app_page.audience_builders': 'Builders and power users',
  'app_page.audience_admin': 'IT, security and workspace administrators',
  'app_page.overview_source': 'Availability varies by product profile, edition and connected services.',
  'app_page.profile_title': 'At a glance',
  'app_page.screens_kicker': 'Interface',
  'app_page.screens_title': 'Inside the workspace',
  'app_page.screens_lead': 'Captures and detail crops show the real control vocabulary used by the app. Sample content is synthetic.',
  'app_page.screen_primary': 'Primary workspace view',
  'app_page.screen_nav': 'Navigation, status and toolbar detail',
  'app_page.screen_content': 'Content and action detail',
  'app_page.screen_note': 'Images are interface captures published with this site. Open the live app before relying on a control, label or sample state.',
  'app_page.cap_kicker': 'Capabilities',
  'app_page.cap_title': 'What the app does',
  'app_page.cap_lead': 'Every capability is listed below, grouped by the job it supports.',
  'app_page.search': 'Filter capabilities…',
  'app_page.clear': 'Clear',
  'app_page.count': '%shown% of %total% capabilities',
  'app_page.no_matches': 'No capability matches this filter.',
  'app_page.state_shipped': 'Available',
  'app_page.state_partial': 'Limited',
  'app_page.state_preview': 'Preview',
  'app_page.directory_count': 'capabilities',
  'app_page.directory_routes': 'documented routes',
  'app_page.group_core': 'Core workspace',
  'app_page.group_ai': 'AI and automation',
  'app_page.group_collab': 'Collaboration and workflow',
  'app_page.group_config': 'Configuration and integrations',
  'app_page.group_interop': 'Import, export and interoperability',
  'app_page.group_governance': 'Governance and controls',
  'app_page.workflow_kicker': 'Operating model',
  'app_page.workflow_title': 'Common workflows',
  'app_page.workflow_lead': 'How teams use the app in practice.',
  'app_page.settings_kicker': 'Configuration',
  'app_page.settings_title': 'Before you start',
  'app_page.settings_lead': 'The options users can configure in the app.',
  'app_page.settings_available': 'Available options',
  'app_page.settings_none': 'This app uses the suite-wide workspace settings.',
  'app_page.deployment': 'Deployment and dependency notes',
  'app_page.api_kicker': 'Technical surface',
  'app_page.api_title': 'API surface and source map',
  'app_page.api_lead': 'Routes below are registered in Rust. Inclusion does not imply anonymous access: authentication, role policy and feature flags still apply.',
  'app_page.method': 'Method',
  'app_page.route': 'Route',
  'app_page.source': 'Source',
  'app_page.additional_routes': 'Show all documented routes',
  'app_page.no_routes': 'No app-specific public HTTP route was found in the audited Rust registrations. This surface may be client-only, use shared platform APIs, or be documented outside botserver. Do not invent an endpoint.',
  'app_page.api_docs': 'Open the generated API reference ↗',
  'app_page.access_kicker': 'Accessibility',
  'app_page.access_title': 'Keyboard and assistive technology',
  'app_page.access_lead': 'Keyboard shortcuts and accessibility features for the app.',
  'app_page.shortcut_key': 'Key',
  'app_page.shortcut_action': 'Action',
  'app_page.no_shortcuts': 'No app-specific keyboard shortcuts were found in the audited BotBook page. Standard desktop and browser navigation still applies.',
  'app_page.access_checks': 'Implementation checks',
  'app_page.access_check_1': 'One main landmark, one h1 and a logical heading order.',
  'app_page.access_check_2': 'Visible focus, skip link and 44 px minimum action targets.',
  'app_page.access_check_3': 'Semantic data tables and native disclosure widgets.',
  'app_page.access_check_4': 'Reduced-motion support and layouts that reflow without page-level horizontal scroll.',
  'app_page.mobile_kicker': 'Reach',
  'app_page.mobile_title': 'Localization and smaller screens',
  'app_page.mobile_lead': 'The marketing page is delivered in ten languages and tested from 360 px upward. Suite localization is a separate runtime setting.',
  'app_page.phone_evidence': 'Phone behavior',
  'app_page.phone_none': 'The audited BotBook page does not define dedicated phone behavior for this app. The public page remains responsive; verify the app’s target viewport before deployment.',
  'app_page.localization': 'The interface is available in multiple languages through the suite language settings.',
  'app_page.limits_kicker': 'Boundaries',
  'app_page.limits_title': 'Limits, prerequisites and troubleshooting',
  'app_page.limits_lead': 'An enterprise page earns trust by stating what is partial, conditional or unavailable.',
  'app_page.partial_title': 'Partial or limited capabilities',
  'app_page.partial_none': 'The audited inventory marks no app-specific capability as Partial. This is not a blanket guarantee for every edition or deployment.',
  'app_page.trust_title': 'Claims and operating boundaries',
  'app_page.troubleshoot_title': 'Troubleshooting checklist',
  'app_page.troubleshoot_1': 'Open the app through the desktop route, not the raw HTML fragment.',
  'app_page.troubleshoot_2': 'Confirm authentication, role policy and the required deployment services.',
  'app_page.troubleshoot_3': 'Retry with synthetic data and inspect the browser console and server log.',
  'app_page.troubleshoot_4': 'If a capability is Partial, reproduce its documented limitation before escalating.',
  'app_page.compare_kicker': 'Alternatives',
  'app_page.compare_title': 'How it compares',
  'app_page.compare_lead': 'This app is often evaluated alongside the products below.',
  'app_page.compare_set': 'Common alternatives',
  'app_page.compare_note': 'Feature depth and fit vary by plan and region.',
  'app_page.compare_cta': 'Open the capability comparison',
  'app_page.selfhost_title': 'Self-hosting',
  'app_page.selfhost_text': 'General Bots is MIT-licensed and can run on infrastructure you control.',
  'app_page.related_kicker': 'Continue',
  'app_page.related_title': 'Related apps and next steps',
  'app_page.related_lead': 'Follow the working context rather than an arbitrary card grid.',
  'app_page.faq_kicker': 'Questions',
  'app_page.faq_title': 'Frequently asked questions',
  'app_page.faq_status_q': 'Is this app supported?',
  'app_page.faq_status_a': 'Check the status beside each feature. Availability depends on the installed edition, permissions and connected services.',
  'app_page.faq_selfhost_q': 'Can this app be self-hosted?',
  'app_page.faq_selfhost_a': 'General Bots is MIT-licensed and can run on self-hosted or managed infrastructure.',
  'app_page.faq_data_q': 'Where can I learn more?',
  'app_page.faq_data_a': 'See the app guide and documentation for setup, workflows and current availability.',
  'app_page.faq_phone_q': 'Does this page work on a phone?',
  'app_page.faq_phone_a': 'The page is responsive and supports light and dark themes. Check the live app for the current mobile layout.',
  'app_page.final_title': 'Bring this app into your workspace.',
  'app_page.final_text': 'Run the suite on infrastructure you control and connect the services this app needs.',
  'app_page.footer_verified': 'Last source audit: 5 December 2026',
  'app_page.footer_product': 'Product commit',
  'app_page.footer_site': 'Site commit',
  'app_page.footer_sources': 'Evidence index',
  'app_page.feature_count': '%count% capabilities',
  'app_page.partial_count': '%count% partial',
  'app_page.category_ai': 'AI & Assistants',
  'app_page.category_business': 'Business',
  'app_page.category_office': 'Office & Productivity',
  'app_page.category_dev': 'Development',
  'app_page.category_system': 'System & Tools',
  'app_page.meta_suffix': 'General Bots',
};

const used = {};
const changed = new Set();
function add(key, value) {
  if (!(key in EN)) {
    EN[key] = value;
  } else if ((key.startsWith('apppages.') || key.startsWith('app_page.') || /^apps\..+\.hero_title$/.test(key)) && EN[key] !== value) {
    EN[key] = value;
    changed.add(key);
  }
  used[key] = EN[key];
  return key;
}
// Direct data-i18n attributes below reference COMMON keys without calling
// common(); register the whole shared block so every catalog receives them.
for (const [key, value] of Object.entries(COMMON)) add(key, value);
function esc(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function p(key, english, slot) {
  const k = add(`apppages.${key}.${slot}`, english);
  return `<p data-i18n="${k}">${esc(english)}</p>`;
}
function h2(key, english, slot, id) {
  const k = add(`apppages.${key}.${slot}`, english);
  return `<h2 id="${id}" data-i18n="${k}">${esc(english)}</h2>`;
}
function h3(key, english, slot) {
  const k = add(`apppages.${key}.${slot}`, english);
  return `<h3 data-i18n="${k}">${esc(english)}</h3>`;
}
function common(key) {
  const k = add(`app_page.${key}`, COMMON[`app_page.${key}`] || key);
  return `<span data-i18n="${k}">${esc(EN[k])}</span>`;
}
function commonAttr(key) { return `data-i18n="${add(`app_page.${key}`, COMMON[`app_page.${key}`] || key)}"`; }
function slug(value) {
  return String(value).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 54) || 'item';
}
function classify(feature) {
  const s = `${feature.name} ${feature.description}`.toLowerCase();
  if (/permission|security|audit|governance|compliance|policy|protect|privacy|kyc|fraud|risk/.test(s)) return 'governance';
  if (/config|setting|integration|connect|provider|account|auth|model|deploy|environment|service/.test(s)) return 'config';
  if (/import|export|share|sync|api|publish|download|format|interop|webhook|mcp/.test(s)) return 'interop';
  if (/comment|collaborat|review|approv|assign|team|member|workflow|assign|handoff|ticket/.test(s)) return 'collab';
  if (/agent|assistant|ai |generate|automat|summar|learn|transcri|vision|prompt|llm/.test(s)) return 'ai';
  return 'core';
}
const GROUP = {
  core: ['app_page.group_core', 'Core workspace'],
  ai: ['app_page.group_ai', 'AI and automation'],
  collab: ['app_page.group_collab', 'Collaboration and workflow'],
  config: ['app_page.group_config', 'Configuration and integrations'],
  interop: ['app_page.group_interop', 'Import, export and interoperability'],
  governance: ['app_page.group_governance', 'Governance and controls'],
};
const categoryKey = {
  'AI & Assistants': 'app_page.category_ai',
  Business: 'app_page.category_business',
  'Office & Productivity': 'app_page.category_office',
  Development: 'app_page.category_dev',
  'System & Tools': 'app_page.category_system',
};
const externalIcon = '<svg class="app-external-icon" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13 13 3M4 3h9v9"/></svg>';
function page(app) {
  const initialCount = EN['app_page.count'].replace(/%(shown|total)%/g, String(app.features.length));
  const key = `apppages.${app.id}`;
  const copy = guideCopy[app.id];
  const metaTitle = add(`${key}.meta_title`, `${copy.title} | General Bots Standard`);
  const metaDesc = add(`${key}.meta_description`, copy.lead);
  const ogDesc = EN[metaDesc];
  const entry = entriesById.get(app.id);
  const revision = copy.sourceRevision || CATALOG.product_commit;
  const source = 'https://github.com/generalbots/generalbots/blob/' + revision + '/' + copy.source;
  const reference = copy.guidePath ? 'https://github.com/generalbots/generalbots/blob/' + revision + '/' + copy.guidePath
    : entry.reference.replace('/blob/' + CATALOG.product_commit + '/', '/blob/' + revision + '/');
  const guideText = (slot, value) => {
    const field = add(`${key}.${slot}`, value);
    return `<span data-i18n="${field}">${esc(value)}</span>`;
  };
  const exampleScript = {
    calendar: 'calendar-example', sheet: 'sheet-example',
    canvas: 'agent-example', vibe: 'agent-example',
    products: 'sales-example', crm: 'sales-example'
  }[app.id];
  const scriptPath = exampleScript && `js/${exampleScript}.js`;
  const photo = copy.examplePhoto;
  const cover = copy.heroPhoto || app.id;
  const coverPath = copy.heroPhoto ? `/img/standard/${cover}.webp` : `/img/standard/apps/${cover}.webp`;
  const coverCredit = photoCredits([cover]);
  const extraCredit = photo && photoCredits([path.basename(photo.image, '.webp')]);
  const exampleSizes = photo?.thumbnail
    ? ` srcset="${esc(photo.thumbnail)} 512w, ${esc(photo.image)} 1024w" sizes="(max-width: 900px) calc(100vw - 80px), (max-width: 1220px) 32vw, 360px"`
    : '';
  const examplePhoto = photo ? `<figure class="app-documentary-photo">
    <img src="${esc(photo.image)}"${exampleSizes} width="1024" height="${photo.height || 683}" alt="${esc(photo.alt)}" data-i18n-attr="alt:${add(`${key}.example_photo_alt`, photo.alt)}" loading="lazy" decoding="async">${extraCredit ? `
    <figcaption>${extraCredit}</figcaption>` : ''}
  </figure>` : '';
  const hints = copy.hints.map(([name, description], i) =>
    `<li><b aria-hidden="true">${i + 1}</b><div><strong>${guideText('control_' + i, name)}</strong><p>${guideText('control_hint_' + i, description)}</p></div></li>`
  ).join('');
  const statusLabel = (copy.preview || entry.preview) ? common('preview') : '';
  const customGroups = Array.isArray(app.groups) && app.groups.length ? app.groups : null;
  const groups = {};
  app.features.forEach((feature) => {
    const group = customGroups && feature.group ? feature.group : classify(feature);
    (groups[group] ||= []).push(feature);
  });
  const groupOrder = customGroups
    ? customGroups.map((g) => g.id).filter((g) => groups[g])
    : ['core', 'ai', 'collab', 'config', 'interop', 'governance'].filter((g) => groups[g]);
  const related = app.related.map((id) => DATA.apps.find((item) => item.id === id)).filter(Boolean);
  const heroTitleKey = add(`apps.${app.id}.hero_title`, copy.title);
  const heroLead = copy.lead;
  const heroLeadKey = add(`${key}.hero_lead`, heroLead);
  const faq = [
    [add(`${key}.faq_status_q`, `Which features are available in ${guideName(app)}?`), add(`app_page.faq_status_a`, COMMON['app_page.faq_status_a'])],
    [add(`${key}.faq_selfhost_q`, `Can ${guideName(app)} be self-hosted?`), 'app_page.faq_selfhost_a'],
  ];
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title data-i18n="${metaTitle}">${esc(EN[metaTitle])}</title>
<meta name="description" content="${esc(ogDesc)}" data-i18n="${metaDesc}">
<link rel="canonical" href="https://standard.generalbots.org/${app.id}/">
<meta property="og:locale" content="en_US">
<meta property="og:title" data-i18n="${metaTitle}" content="${esc(EN[metaTitle])}">
<meta property="og:description" data-i18n="${metaDesc}" content="${esc(ogDesc)}">
<meta property="og:type" content="website">
<meta property="og:image" content="https://standard.generalbots.org${coverPath}">
<meta property="og:url" content="https://standard.generalbots.org/${app.id}/">
<meta name="robots" content="index, follow">
<link rel="icon" type="image/x-icon" href="/favicon.ico">
<link rel="icon" type="image/svg+xml" href="/logo.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/css/site.min.css?v=12">
<link rel="stylesheet" href="/css/design-system.css?v=11">
<link rel="stylesheet" href="/css/app-page.css?v=${appStyleVersion}">
<link rel="stylesheet" href="/css/workflow-figure.css">
<script>try{document.documentElement.dataset.theme=localStorage.getItem("gb-theme")||"system"}catch(e){}</script>
<link rel="alternate" hreflang="x-default" href="https://standard.generalbots.org/${app.id}/">
${LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="https://standard.generalbots.org/${app.id}/?lang=${l}">`).join('\n')}
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: guideName(app),
  description: ogDesc,
  url: `https://standard.generalbots.org/${app.id}/`,
  isPartOf: { '@type': 'WebSite', name: 'General Bots', url: 'https://standard.generalbots.org' },
})}</script>
</head>
<body class="app-page">
<a href="#main-content" class="sr-only skip-link app-skip" ${commonAttr('skip')}>${esc(EN['app_page.skip'])}</a>
<div hx-get="/partials/header.html" hx-swap="innerHTML" hx-trigger="load"></div>
<main id="main-content">
<div class="container">
<nav class="app-breadcrumb" aria-label="Breadcrumb" data-i18n-attr="aria-label:app_page.breadcrumb">
<ol><li><a href="/" ${commonAttr('breadcrumb_home')}>${esc(EN['app_page.breadcrumb_home'])}</a></li><li><a href="/apps/" ${commonAttr('breadcrumb_apps')}>${esc(EN['app_page.breadcrumb_apps'])}</a></li><li aria-current="page">${esc(guideName(app))}</li></ol>
</nav>
</div>
<header class="app-hero">
<div class="container app-hero-grid">
<div>
<div class="app-eyebrow-row">
<span class="app-eyebrow" data-i18n="${categoryKey[app.category]}">${esc(app.category)}</span>
${statusLabel ? `<span class="app-chip app-chip--preview">${statusLabel}</span>` : ''}

</div>
<h1 data-i18n="${heroTitleKey}">${esc(EN[heroTitleKey])}</h1>
<p class="app-hero-lead" data-i18n="${heroLeadKey}">${esc(heroLead)}</p>
<div class="app-actions">
<a class="app-btn app-btn--primary" href="/downloads/"><svg class="gb-download-glyph" viewBox="0 0 24 24" aria-hidden="true"><use href="/img/standard/download.svg#download"></use></svg><span data-i18n="standard.download_cta">Download Standard</span></a>
<a class="app-btn" href="${esc(reference)}" hreflang="en" target="_blank" rel="noopener noreferrer">${common('cta_guide')}${externalIcon}</a>
<a class="app-btn" href="${esc(entry.comparison || entry.reference)}" ${commonAttr('cta_compare')}>${esc(EN['app_page.cta_compare'])}</a>
</div>
</div>
${coverCredit ? '<div>' : ''}<img class="app-editorial-photo" src="${coverPath}" alt="${esc(copy.photoAlt)}" data-i18n-attr="alt:${add(`${key}.photo_alt`, copy.photoAlt)}" width="${copy.photoSize[0]}" height="${copy.photoSize[1]}"
     srcset="${thumbnail(cover)} 448w, ${coverPath} ${copy.photoSize[0]}w"
     sizes="(max-width: 900px) calc(100vw - 40px), (max-width: 1220px) 44vw, 530px" fetchpriority="high" decoding="async">${coverCredit ? coverCredit + '</div>' : ''}
</div>
</header>
<div class="container">
<div class="app-facts">
${statusLabel ? `<div class="app-fact"><strong>${statusLabel}</strong></div>` : ''}
<div class="app-fact"><span ${commonAttr('category')}>${esc(EN['app_page.category'])}</span><strong data-i18n="${categoryKey[app.category]}">${esc(app.category)}</strong></div>
<div class="app-fact"><span ${commonAttr('capabilities')}>${esc(EN['app_page.capabilities'])}</span><strong data-i18n="${add(`${key}.fact_count`, `${app.features.length} capabilities`)}">${esc(`${app.features.length} capabilities`)}</strong></div>
</div>
</div>
<nav class="app-toc" aria-label="On this page" data-i18n-attr="aria-label:app_page.on_this_page">
<div class="container"><ul>
${[
  ['overview', 'nav_overview'], ['interface', 'interface'], ['with-chat', 'with_chat'], ['capabilities', 'nav_capabilities'], ['settings', 'nav_settings'], ['compare', 'nav_compare'], ['related', 'nav_related'], ['faq', 'nav_faq'],
].map(([id, k]) => `<li><a href="#${id}" ${commonAttr(k)}>${esc(EN[`app_page.${k}`])}</a></li>`).join('')}
</ul></div>
</nav>
<section class="app-section" id="overview">
<div class="container">
<div class="app-section-head"><div>${h2(app.id, copy.exampleTitle, 'example_title', 'overview-title')}</div></div>
<div class="app-overview">
<div class="app-prose">${p(app.id, copy.example, 'example')}
${figure(app.id)}</div>
<aside class="app-audience">${h3(app.id, EN['app_page.audience_title'], 'audience_title')}<ul>${app.audiences.map((a, i) => {
  const k = add(`${key}.audience_${i}`, a);
  return `<li data-i18n="${k}">${esc(a)}</li>`;
}).join('')}</ul>${examplePhoto}</aside>
</div>${appExample(app.id, copy.sample, guideText)}
</div>
</section>
<section class="app-section app-section--alt" id="interface" aria-labelledby="interface-title">
<div class="container app-ui-grid">
<div><h2 id="interface-title" ${commonAttr('interface')}>${esc(EN['app_page.interface'])}</h2>
<ol class="app-ui-hints">${hints}</ol></div>
<figure class="app-ui-plate"><svg viewBox="0 0 320 180" role="img" aria-labelledby="ui-caption"><use href="/img/standard/app-interfaces.svg#${app.id}"></use></svg>
<figcaption id="ui-caption"><span>${esc(guideName(app))}</span><span data-i18n="standard.ui_diagram">Interface diagram</span></figcaption></figure>
</div></section>
<section class="app-section" id="with-chat" aria-labelledby="chat-guide-title"><div class="container app-chat-grid">
<div><h2 id="chat-guide-title" ${commonAttr('with_chat')}>${esc(EN['app_page.with_chat'])}</h2><p class="app-chat-result">${guideText('chat_result', copy.result)}</p>
<div class="app-chat-links"><a href="/technical/#agent-workspace" data-i18n="standard.agent_explained">How the agent workspace works</a><a href="${esc(source)}" data-i18n="standard.source">Source code</a></div></div>
<figure class="app-prompt">
  <figcaption data-i18n="standard.example_request">Example request</figcaption>
  <blockquote>${guideText('chat_prompt', copy.prompt)}</blockquote>
  <div class="app-copy-row" hidden>
    <button type="button" class="app-btn" data-copy-prompt>
      <svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">
        <rect x="7" y="7" width="10" height="11" rx="2"/><path d="M4 13H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v1"/>
      </svg>
      <span data-i18n="standard.copy_prompt">Copy request</span>
    </button>
    <span role="status" data-success="Copied" data-fallback="Text selected. Copy it manually." data-i18n-attr="data-success:downloads.copied,data-fallback:standard.copy_fallback"></span>
  </div>
</figure>
</div></section>
<section class="app-section" id="capabilities">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('cap_kicker')}>${esc(EN['app_page.cap_kicker'])}</p>${h2(app.id, EN['app_page.cap_title'], 'cap_title', 'capabilities-title')}</div></div>
<div class="app-toolbar">
<label class="sr-only" for="capabilitySearch" data-i18n="app_page.search">${esc(EN['app_page.search'])}</label>
<input class="app-search" id="capabilitySearch" type="search" placeholder="${esc(EN['app_page.search'])}" data-i18n-attr="placeholder:app_page.search">
<button class="app-btn" type="button" id="capabilityClear" ${commonAttr('clear')}>${esc(EN['app_page.clear'])}</button>
<span class="app-filter-note" id="capabilityCount" role="status" aria-live="polite" data-i18n="app_page.count" data-template="${esc(EN['app_page.count'])}">${esc(initialCount)}</span>
</div>
<p class="app-empty-filter" id="capabilityEmpty" hidden data-i18n="app_page.no_matches">${esc(EN['app_page.no_matches'])}</p>
<div class="app-capability-groups">
${groupOrder.map((g) => {
  const meta = customGroups ? customGroups.find((x) => x.id === g) : null;
  const gk = meta ? add(`${key}.group_${g}`, meta.title) : GROUP[g][0];
  const gt = meta ? meta.title : GROUP[g][1];
  return `<section class="app-cap-group" data-cap-group aria-labelledby="cap-${g}"><header><h3 id="cap-${g}" data-i18n="${gk}">${esc(gt)}</h3><span class="app-count">${esc(String(groups[g].length))}</span></header><div class="app-cap-list" role="list">${groups[g].map((f, i) => {
  // Keep catalog keys stable when a guide clarifies an action from the registry.
  const feature = slug(f.name);
  const nk = add(`${key}.feature_${feature}`, copy.capabilityLabels?.[feature] ?? f.name);
  return `<article class="app-cap" role="listitem" data-capability><h4><span data-i18n="${nk}">${esc(EN[nk])}</span><span class="app-state${f.status === 'partial' ? ' app-state--partial' : ''}" data-i18n="app_page.state_${f.status}">${esc(EN[`app_page.state_${f.status}`])}</span></h4></article>`;
}).join('')}</div></section>`;
}).join('')}
</div>
</div>
</section>
<section class="app-section" id="settings">
<div class="container">
<div class="app-section-head"><div>${h2(app.id, EN['app_page.settings_title'], 'settings_title', 'settings-title')}</div></div>
<div class="app-prose">${p(app.id, copy.setup, 'setup')}</div>
</div>
</section>
<section class="app-section app-section--alt" id="compare">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('compare_kicker')}>${esc(EN['app_page.compare_kicker'])}</p>${h2(app.id, EN['app_page.compare_title'], 'compare_title', 'compare-title')}</div></div>
<div class="app-compare">
<article class="app-panel"><a class="app-btn" href="${esc(entry.comparison || entry.reference)}">${common('compare_cta')}${externalIcon}</a></article>
<article class="app-panel">${h3(app.id, EN['app_page.selfhost_title'], 'selfhost_title')}<p>${common('selfhost_text')}</p></article>
</div>
</div>
</section>
<section class="app-section" id="related">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('related_kicker')}>${esc(EN['app_page.related_kicker'])}</p>${h2(app.id, EN['app_page.related_title'], 'related_title', 'related-title')}</div></div>
<div class="app-related">${related.map((r) => {
  const rk = guideCopy[r.id] ? add(`apppages.${r.id}.hero_lead`, guideCopy[r.id].lead) : `standard.catalog_extra_${r.id.replaceAll('-', '_')}`;
  const summary = EN[rk];
  return `<a href="${esc(appLink(entriesById.get(r.id)))}"><h3>${esc(guideName(r))}</h3><p data-i18n="${rk}">${esc(summary)}</p></a>`;
}).join('')}</div>
</div>
</section>
<section class="app-section app-section--alt" id="faq">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('faq_kicker')}>${esc(EN['app_page.faq_kicker'])}</p>${h2(app.id, EN['app_page.faq_title'], 'faq_title', 'faq-title')}</div></div>
<div class="app-faq">${faq.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary data-i18n="${q}">${esc(EN[q])}</summary><p data-i18n="${a}">${esc(EN[a])}</p></details>`).join('')}</div>
</div>
</section>
<section class="app-final">
<div class="container">
<h2 data-i18n="app_page.final_title">${esc(EN['app_page.final_title'])}</h2>
<p data-i18n="app_page.final_text">${esc(EN['app_page.final_text'])}</p>
<div class="app-actions"><a class="app-btn app-btn--primary" href="/hosting/" ${commonAttr('cta_deploy')}>${esc(EN['app_page.cta_deploy'])}</a></div>
</div>
</section>
</main>
<div hx-get="/partials/footer.html" hx-swap="innerHTML" hx-trigger="load"></div>
<script defer src="/lite/vendor/htmx.min.js"></script>
<script defer src="/js/site.min.js?v=14"></script>
<script defer src="/js/app-page.js?v=${appScriptVersion}"></script>${scriptPath ? `\n<script defer src="/${scriptPath}?v=${assetVersion(scriptPath)}"></script>` : ''}
</body>
</html>
`;
}

for (const app of DATA.apps) {
  const out = path.join(ROOT, app.id, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const link = esc(CATALOG.redirects[app.id] || appLink(entriesById.get(app.id)));
  const title = esc(app.title);
  const markup = guidePages.has(app.id) ? page(app) : `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | General Bots${link.startsWith('https://features.') ? ' Features' : ''}</title>
  <meta name="robots" content="noindex, follow">
  <meta http-equiv="refresh" content="0; url=${link}">
  <link rel="canonical" href="${link}">
</head>
<body><main><a href="${link}">${title} · General Bots</a></main></body>
</html>
`;
  fs.writeFileSync(out, markup);
}

const comparisons = {
  office: { topic: 'time', apps: ['clock', 'timer', 'timeclock'] },
  business: { topic: 'retail', apps: ['products', 'pos', 'retail'] },
  system: { topic: 'files', apps: ['drive', 'photos', 'recycle'] },
};
function comparisonFor(category) {
  if (!comparisons[category]) return '';
  const { topic, apps } = comparisons[category];
  const heading = 'standard.' + topic + '_compare';
  const examples = apps.map(id => {
    const entry = entriesById.get(id);
    const title = guidePages.has(id) ? guideName(guidePages.get(id)) : entry.title;
    const key = 'standard.' + topic + '_example_' + id;
    return `<a href="${esc(appLink(entry))}">
        <svg width="160" height="84" viewBox="0 0 160 84" aria-hidden="true"><use href="/img/standard/${topic}-tools.svg#${id}"></use></svg>
        <strong>${esc(title)}</strong><span data-i18n="${key}">${esc(EN[key])}</span>
      </a>`;
  });
  return `\n    <details class="st-app-comparison" data-compare="${topic}">
      <summary data-i18n="${heading}">${esc(EN[heading])}</summary>
      <div>${examples.join('\n      ')}</div>
    </details>`;
}

function directoryPage() {
  const appPages = new Map(DATA.apps.map(app => [app.id, app]));
  const credits = [];
  const items = [];
  const categories = [
    ['ai', 'app_page.category_ai', 'AI & Assistants'],
    ['office', 'app_page.category_office', 'Office & Productivity'],
    ['business', 'app_page.category_business', 'Business'],
    ['dev', 'app_page.category_dev', 'Development'],
    ['system', 'app_page.category_system', 'System & Tools'],
  ];
  const catalogDescription = EN['standard.catalog_meta_description'];
  const card = entry => {
    const [image, fallback] = cardPhotos(entry);
    credits.push(image, fallback);
    const page = appPages.get(entry.id);
    const inGuide = guidePages.has(entry.id);
    const title = inGuide ? guideName(page) : page?.title || entry.title;
    items.push({ '@type': 'ListItem', position: items.length + 1, name: title,
      url: new URL(appLink(entry), 'https://standard.generalbots.org').href });
    const summaryKey = inGuide ? `apppages.${entry.id}.hero_lead` : `standard.catalog_extra_${entry.id.replaceAll('-', '_')}`;
    const summary = EN[summaryKey];
    if (!summary) throw new Error(`Missing directory text: ${summaryKey}`);
    const search = [entry.id, title, entry.keywords, formerNames[entry.id], summary].filter(Boolean).join(' ');
    const aliasKey = 'standard.catalog_search_' + entry.id;
    const aliases = EN[aliasKey] ? ` data-aliases="${esc(EN[aliasKey])}" data-i18n-attr="data-aliases:${aliasKey}"` : '';
    const titleAttr = page && title === page.title ? ` data-i18n="apps.${entry.id}.title"` : '';
    const label = inGuide ? 'standard.catalog_guide' : entry.comparison ? 'standard.catalog_reference' : 'standard.catalog_manual';
    return `          <a class="st-directory-card" href="${esc(appLink(entry))}" data-app="${entry.id}" aria-labelledby="name-${entry.id} meta-${entry.id}" aria-describedby="description-${entry.id}" data-search="${esc(search)}"${aliases}>
            <img class="st-directory-photo" src="${thumbnail(image)}"${fallback ? ` data-fallback="${thumbnail(fallback)}"` : ''} alt="" width="448" height="224" loading="lazy" decoding="async">
            <strong id="name-${entry.id}"${titleAttr}>${esc(title)}</strong>
            <p id="description-${entry.id}" data-i18n="${summaryKey}">${esc(summary)}</p>
            <span class="st-card-meta" id="meta-${entry.id}">
              <span>${(entry.preview || guideCopy[entry.id]?.preview) ? '<span class="st-card-preview" data-i18n="app_page.preview">Preview</span>' : ''}</span>
              <span data-i18n="${label}">${esc(EN[label])}</span>
            </span>
          </a>`;
  };
  const filterButtons = categories.map(([id, key, title]) =>
    `        <button type="button" data-category-filter="${id}" aria-pressed="false" data-i18n="${key}">${esc(title)}</button>`,
  ).join('\n');
  const categorySections = categories.map(([id, key, title]) => {
    const entries = CATALOG.apps.filter(entry => entry.category === id)
      .sort((first, second) => Number(guidePages.has(second.id)) - Number(guidePages.has(first.id)));
    return `    <section class="st-directory-group" data-category="${id}" aria-labelledby="dir-${id}">
      <h2 id="dir-${id}" data-i18n="${key}">${esc(title)}</h2>${comparisonFor(id)}
      <div class="st-directory-grid">
${entries.map(card).join('\n')}
      </div>
    </section>`;
  }).join('\n');
  const title = 'App directory | General Bots Standard';
  const schema = {
    '@context': 'https://schema.org', '@type': 'CollectionPage',
    name: title, url: 'https://standard.generalbots.org/apps/', inLanguage: 'en',
    description: catalogDescription,
    mainEntity: { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items },
  };
  return `<!DOCTYPE html>
<html lang="en" data-theme="system">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title data-i18n="standard.catalog_meta_title">${title}</title>
  <meta name="description" data-i18n="standard.catalog_meta_description" content="${catalogDescription}">
  <link rel="canonical" href="https://standard.generalbots.org/apps/">
  <meta property="og:locale" content="en_US">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${catalogDescription}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://standard.generalbots.org/apps/">
  <meta property="og:image" content="https://standard.generalbots.org/img/standard/workspace.webp">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
  <link rel="icon" href="/favicon.ico">
  <link rel="stylesheet" href="/css/site.min.css?v=12">
  <link rel="stylesheet" href="/css/design-system.css?v=11">
  <link rel="stylesheet" href="/css/standard.css?v=${assetVersion('css/standard.css')}">
  <script src="/js/standard-theme.js"></script>
</head>
<body class="standard-page">
  <a href="#main-content" class="st-skip" data-i18n="common.skip_to_content">Skip to content</a>
  <div class="st-header" hx-get="/partials/header.html" hx-swap="innerHTML" hx-trigger="load">
    <nav class="st-header-fallback st-container" aria-label="Menu">
      <a href="/">General Bots Standard</a>
      <a href="/use-cases/">Use cases</a>
      <a href="/apps/">Apps</a>
    </nav>
  </div>
  <main class="st-container st-directory" id="main-content" data-directory>
    <header class="st-directory-head">
      <p class="st-kicker">General Bots Standard</p>
      <h1 data-i18n="standard.catalog_title">General Bots app directory</h1>
      <p class="st-directory-lead" data-i18n="standard.catalog_intro">From AI chat and everyday office work to sales and operations, see what your team can use in the General Bots workspace.</p>
      <div class="st-actions">
        <a class="st-link" href="/use-cases/"><span data-i18n="standard.explore">Explore use cases</span> <span aria-hidden="true">→</span></a>
        <a class="st-link" href="https://features.generalbots.org/"><span data-i18n="standard.compare">Compare capabilities</span> <span class="st-diag" aria-hidden="true">→</span></a>
      </div>
    </header>
    <div class="st-directory-tools" hidden>
      <label class="st-directory-search">
        <span data-i18n="standard.catalog_search">Search apps</span>
        <input type="search" placeholder="Try CRM, documents or calendar" data-i18n="standard.catalog_placeholder" aria-controls="catalog-entries">
      </label>
      <div class="st-filters" role="group" aria-label="App categories" data-i18n-attr="aria-label:standard.catalog_filters">
        <button type="button" data-category-filter="all" aria-pressed="true" data-i18n="standard.catalog_all">All apps</button>
${filterButtons}
      </div>
      <div class="st-directory-feedback">
        <p class="st-directory-count" role="status" aria-atomic="true" data-directory-count></p>
        <button type="button" data-directory-reset hidden data-i18n="standard.catalog_reset">${esc(EN['standard.catalog_reset'])}</button>
      </div>
      <p class="st-empty" data-directory-empty hidden data-i18n="standard.catalog_empty">No apps match. Try another search or category.</p>
    </div>
    <p class="st-directory-note" data-i18n="standard.catalog_scope">${esc(EN['standard.catalog_scope'])}</p>
    <p class="st-directory-note" data-i18n="standard.catalog_availability">Some apps marked Preview require Preview mode. Availability also depends on your installation and connected services.</p>
    <div id="catalog-entries">
${categorySections}
    </div>
    ${photoCredits(credits)}
    <p class="st-directory-note"><a class="st-link" href="https://github.com/generalbots/generalbots/tree/${CATALOG.product_commit}/botserver/src/apps/registry"><span data-i18n="standard.catalog_source">View the app registry on GitHub</span> <span class="st-diag" aria-hidden="true">→</span></a></p>
  </main>
  <div hx-get="/partials/footer.html" hx-swap="innerHTML" hx-trigger="load"></div>
  <script defer src="/lite/vendor/htmx.min.js"></script>
  <script defer src="/js/site.min.js?v=14"></script>
  <script defer src="/js/standard.js?v=${assetVersion('js/standard.js')}"></script>
</body>
</html>
`;
}
fs.writeFileSync(path.join(ROOT, 'apps/index.html'), directoryPage());
console.log('wrote apps directory');

// Every visible new key must exist in all catalogs, even when translation is
// pending. The translation pass fills real values; validation fails on English
// placeholders left in localized catalogs.
for (const lang of LANGS) {
  const file = path.join(ROOT, 'lang', `${lang}.json`);
  const catalog = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const key of changed) delete catalog[key];
  for (const key of Object.keys(used)) {
    if (!(key in catalog)) catalog[key] = EN[key];
  }
  fs.writeFileSync(file, JSON.stringify(catalog, null, 2) + '\n');
}
fs.writeFileSync(EN_PATH, JSON.stringify(EN, null, 2) + '\n');
fs.writeFileSync(path.join(ROOT, 'data/app-page-keys.json'), JSON.stringify({ generated_at: DATA.generated_at, keys: used }, null, 2) + '\n');
console.log(`guides=${guidePages.size} legacy_redirects=${DATA.apps.length - guidePages.size} new_keys=${Object.keys(used).length} catalogs=${LANGS.length + 1}`);
