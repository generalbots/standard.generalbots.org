#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/app-pages.json'), 'utf8'));
const CATALOG = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/app-catalog.json'), 'utf8'));
const entriesById = new Map(CATALOG.apps.map(entry => [entry.id, entry]));
const guideIds = new Set([
  'approvals', 'automations', 'billing', 'calendar', 'chat', 'crm', 'docs', 'drive',
  'handoff', 'integrations', 'mail', 'meet', 'paper', 'products', 'sheet', 'slides', 'tasks', 'tickets',
]);
const guidePages = new Map(DATA.apps.filter(app => guideIds.has(app.id)).map(app => [app.id, app]));
function appLink(entry) {
  return guidePages.has(entry.id) ? `/${entry.id}/` : entry.comparison || entry.reference;
}

const EN_PATH = path.join(ROOT, 'lang/en.json');
const EN = JSON.parse(fs.readFileSync(EN_PATH, 'utf8'));
const LANGS = ['pt', 'es', 'fr', 'de', 'ja', 'zh-cn', 'it', 'ko', 'ru'];
const PRODUCT = DATA.product_commit;
const SITE_COMMIT = DATA.site_commit;
const REPO = 'https://github.com/generalbots/generalbots';

const COMMON = {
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
  'app_page.cta_guide': 'Read the guide ↗',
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
  'app_page.settings_title': 'Settings and configuration',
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
  'app_page.compare_cta': 'Open the capability comparison ↗',
  'app_page.selfhost_title': 'Self-hosting',
  'app_page.selfhost_text': 'General Bots is MIT-licensed and can run on infrastructure you control.',
  'app_page.related_kicker': 'Continue',
  'app_page.related_title': 'Related apps and next steps',
  'app_page.related_lead': 'Follow the working context rather than an arbitrary card grid.',
  'app_page.faq_kicker': 'Questions',
  'app_page.faq_title': 'Frequently asked questions',
  'app_page.faq_status_q': 'Is this app supported?',
  'app_page.faq_status_a': 'The support state is shown at the top of this page. Availability can vary by plan and connected services.',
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

// Public copy: strip audit/developer language and synthetic-data disclosures.
// The app pages are product pages, not implementation reports.
const PRIVATE_COPY_RE = /\b(?:401|403|404|405|500|API|HTMX|Rust|BotBook|registry|audit(?:ed|s)?|synthetic|labelled|labeled|captur(?:e|ed|es|ing)|fixture(?:s)?|JWT|WebRTC|Chromium|renderer|source map|endpoints?|commit(?:s)?|auth(?:entication)?|auth-gated|token|desktop shell|CSS|DOM|defect|clip(?:ped|s)?|overflow|fake camera|not executed|not exercised|was not|were not|does not|do not|no .* exists|implementation|shipped|evidence|precondition|marked partial|explicitly marked|the page (?:marks|records|keeps|shows)|was found|were found|found in|inert|visible|absent|missing|unwired|documented|sample values?|test[- ]send|IIFE|addEventListener|onclick|window\.|innerHTML|scoped|hardcoded|placeholder|gap(?:s)?|wiring|exposed|browser|handler|the (?:control|action|page|toolbar|dialog|panel|card|tab|button|field|header|row|table|list|menu|form|modal|selector)|no\b[^.]*\b(?:was|were|is|are|exists|found|present|shown)\b|not (?:wired|registered|implemented|executed|saved|created|edited|deleted|changed|sent|recorded|scheduled|imported|exported|present|available)|verify|ensure|confirm|expose|provide|never|should|must|localStorage|RBAC|backend|from the server|server-side|the UI|not implemented|disabled|hardcode|repository|codebase|xterm|websocket|incus|rbac|vms?|containers?|deployments?|editions?|servers?|renderers?|addons?|hardcode|monaco|cdn|distinguish|browser-test|before publishing|link the exact|not-compiled|missing-vm|agent-vm|reconnecting|Ctrl\+|Cmd\+|Alt\+|Shift\+)\b/i;
function publicCopy(value, fallback = '') {
  let text = String(value ?? '')
    .replace(/\*{0,2}Observed\s+\d{4}-\d{2}-\d{2}[\s\S]*$/i, '')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/\s+—\s+partial:[\s\S]*$/i, '')
    .replace(/\([^)]*(?:synthetic|401|API|HTMX|CSS|audit|capture|fixture|renderer)[^)]*\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  const clauses = text.split(/(?<=[.!?;])\s+|;\s*/).filter((part) => part && !PRIVATE_COPY_RE.test(part));
  text = clauses.join(' ').replace(/\s+/g, ' ').replace(/;\s*$/, '').trim();
  if (text.length < 18) return fallback;
  return text;
}
function featureCopy(feature, app) {
  // Capability names and status are the public contract. Descriptions from
  // internal audit notes are intentionally not rendered.
  return '';
}
function publicWorkflow(workflow, app) {
  const raw = `${workflow.title} ${workflow.body}`;
  if (/primary job|failure and permission|responsive and localized|interoperability\s+—|precondition:|demonstrate\s+\*\*|inspect the resulting|no silent success|raw keys|fragment directly|test record|observed\s+\d{4}|evidence:/i.test(raw)) return null;
  const body = publicCopy(
    String(workflow.body || '').replace(/\s+through the desktop shell(?: \(never the fragment directly\))?/i, ''),
    '',
  );
  if (!body || body.length < 24) return null;
  return { title: workflow.title, body };
}
function attrKey(key, value, slot) {
  const k = add(`apppages.${key}.${slot}`, value);
  return `data-i18n="${k}"`;
}
function text(key, english, slot) {
  const k = add(`apppages.${key}.${slot}`, english);
  return `<span data-i18n="${k}">${esc(english)}</span>`;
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
function sourceUrl(source) {
  let value = String(source || '').split(';')[0].trim().replace(/^`|`$/g, '');
  if (value.startsWith('botserver/')) value = value.slice('botserver/'.length);
  if (value.startsWith('/')) value = value.replace(/^\//, '');
  if (value.startsWith('crates/') || value.startsWith('src/')) value = `botserver/${value}`;
  if (!value.includes('/')) return null;
  return `${REPO}/blob/${PRODUCT}/${value}`;
}
function sourceLink(source) {
  const trimmed = String(source || '').split(';')[0].trim().replace(/^`|`$/g, '');
  const url = sourceUrl(trimmed);
  return url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(trimmed)}</a>` : esc(trimmed);
}
function uniqueEvidence(app) {
  const all = [];
  for (const f of app.features) all.push(...String(f.evidence || '').split(';').map((x) => x.trim()));
  for (const r of app.routes) all.push(...r.sources);
  return [...new Set(all.filter((x) => x && x.includes('/')))].slice(0, 24);
}
function routeTable(routes) {
  return `<div class="app-route-wrap"><table class="app-route"><thead><tr><th>${common('method')}</th><th>${common('route')}</th><th>${common('source')}</th></tr></thead><tbody>${routes.map((r) => `<tr><td>${esc(r.methods.join(' / '))}</td><td><code>${esc(r.path)}</code></td><td>${r.sources.map(sourceLink).join('<br>')}</td></tr>`).join('')}</tbody></table></div>`;
}
function configFeatures(app) {
  return app.features.filter((f) => /config|setting|connect|integration|provider|account|auth|model|deploy|environment|permission|security|share|sync|import|export|admin|policy|storage|service/i.test(`${f.name} ${f.description}`)).slice(0, 8);
}
function page(app) {
  const key = `apppages.${app.id}`;
  const metaTitle = add(`${key}.meta_title`, `${app.title} — ${app.category} for the General Bots suite | General Bots`);
  const metaDesc = add(`${key}.meta_description`, `${app.title}: ${app.features.length} capabilities, common workflows and configuration options for ${app.title} in General Bots.`);
  const ogDesc = EN[metaDesc];
  const entry = entriesById.get(app.id);
  const statusLabel = entry.preview ? common('preview') : '';
  const customGroups = Array.isArray(app.groups) && app.groups.length ? app.groups : null;
  const groups = {};
  app.features.forEach((feature) => {
    const group = customGroups && feature.group ? feature.group : classify(feature);
    (groups[group] ||= []).push(feature);
  });
  const groupOrder = customGroups
    ? customGroups.map((g) => g.id).filter((g) => groups[g])
    : ['core', 'ai', 'collab', 'config', 'interop', 'governance'].filter((g) => groups[g]);
  const featuredNames = app.features.slice(0, 3).map((f) => f.name);
  const config = configFeatures(app);
  const workflows = app.workflows.map((w) => publicWorkflow(w, app)).filter(Boolean);
  const partial = app.features.filter((f) => f.status === 'partial');
  const evidence = uniqueEvidence(app);
  const related = app.related.map((id) => DATA.apps.find((x) => x.id === id)).filter(Boolean);
  const heroTitleKey = add(`apps.${app.id}.hero_title`, app.hero_title);
  const heroLead = publicCopy(app.lead, `${app.title} is part of the General Bots suite.`);
  const heroLeadKey = add(`${key}.hero_lead`, heroLead);
  const statusAudience = app.audiences.join(', ');
  const cleanLead = publicCopy(app.lead, `${app.title} is part of the General Bots suite.`);
  const overview = [
    p(app.id, cleanLead, 'overview_app'),
    p(app.id, `${app.title} is part of the ${app.category} group in General Bots, designed for ${statusAudience}. It brings the app’s core tasks into one workspace alongside the rest of the suite.`, 'overview_p1'),
  ].join('');
  const keyboard = app.keyboard.length
    ? `<div class="app-shortcuts">${app.keyboard.slice(0, 12).map((row, i) => {
        const k = add(`${key}.shortcut_${i}`, row.action);
        return `<div class="app-shortcut"><span data-i18n="${k}">${esc(row.action)}</span><kbd>${esc(row.keys)}</kbd></div>`;
      }).join('')}</div>`
    : `<p class="app-callout">${common('no_shortcuts')}</p>`;
  const phoneText = app.phone || EN['app_page.phone_none'];
  const phoneKey = app.phone ? add(`${key}.phone`, app.phone) : 'app_page.phone_none';
  const configHtml = config.length
    ? `<ul>${config.map((f) => {
        const k = add(`${key}.feature_${slug(f.name)}`, f.name);
        const desc = featureCopy(f, app);
        const dk = add(`${key}.feature_${slug(f.name)}_desc`, desc);
        return `<li><strong data-i18n="${k}">${esc(f.name)}</strong>${desc ? ` — <span data-i18n="${dk}">${esc(desc)}</span>` : ''}</li>`;
      }).join('')}</ul>`
    : `<p>${common('settings_none')}</p>`;
  const deploymentTrust = app.trust.filter((x) => /require|deployment|deploy|edition|service|incus|docker|auth|permission|preview|support|server|external|instance|cloud|browser|token|storage/i.test(x)).slice(0, 5);
  const faq = [
    [add(`${key}.faq_status_q`, `Is ${app.title} supported?`), add(`app_page.faq_status_a`, COMMON['app_page.faq_status_a'])],
    [add(`${key}.faq_selfhost_q`, `Can ${app.title} be self-hosted?`), 'app_page.faq_selfhost_a'],
    [add(`${key}.faq_data_q`, `Where can I learn more about ${app.title}?`), 'app_page.faq_data_a'],
    [add(`${key}.faq_phone_q`, `Does ${app.title} work on a phone?`), 'app_page.faq_phone_a'],
  ];
  const screenAlt = add(`${key}.screen_alt`, `${app.title} interface in the General Bots suite`);
  const routeCountText = app.route_note ? add(`${key}.route_note`, app.route_note) : add(`${key}.route_count`, app.routes.length ? `${app.routes.length} Rust-registered routes are documented for this app.` : 'No app-specific public Rust route was found for this app in the audited registrations.');
  const screenshot = app.hero_image || `/img/apps/${app.id}/screen.webp`;
  const ogImage = `/img/apps/${app.id}/og.webp`;
  const gallery = Array.isArray(app.gallery) && app.gallery.length ? app.gallery : null;
  const galleryNoteKey = app.gallery_note ? add(`${key}.gallery_note`, app.gallery_note) : 'app_page.screen_note';
  const galleryNote = app.gallery_note || EN['app_page.screen_note'];
  const screensLeadKey = app.screens_lead ? add(`${key}.screens_lead`, app.screens_lead) : 'app_page.screens_lead';
  const screensLead = app.screens_lead || EN['app_page.screens_lead'];

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title data-i18n="${metaTitle}">${esc(EN[metaTitle])}</title>
<meta name="description" content="${esc(ogDesc)}" data-i18n="${metaDesc}">
<link rel="canonical" href="https://standard.generalbots.org/${app.id}/">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(EN[metaTitle])}">
<meta property="og:description" content="${esc(ogDesc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://standard.generalbots.org/${app.id}/">
<meta name="robots" content="index, follow">
<link rel="icon" type="image/x-icon" href="/favicon.ico">
<link rel="icon" type="image/svg+xml" href="/logo.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/css/site.min.css?v=8">
<link rel="stylesheet" href="/css/design-system.css">
<link rel="stylesheet" href="/css/app-page.css?v=7">
<script>try{document.documentElement.dataset.theme=localStorage.getItem("gb-theme")||"system"}catch(e){}</script>
<link rel="alternate" hreflang="x-default" href="https://standard.generalbots.org/${app.id}/">
${LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="https://standard.generalbots.org/${app.id}/?lang=${l}">`).join('\n')}
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: app.title,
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
<ol><li><a href="/" ${commonAttr('breadcrumb_home')}>${esc(EN['app_page.breadcrumb_home'])}</a></li><li><a href="/apps/" ${commonAttr('breadcrumb_apps')}>${esc(EN['app_page.breadcrumb_apps'])}</a></li><li aria-current="page">${esc(app.title)}</li></ol>
</nav>
</div>
<header class="app-hero">
<div class="container app-hero-grid app-hero-grid--text">
<div>
<div class="app-eyebrow-row">
<span class="app-eyebrow" data-i18n="${categoryKey[app.category]}">${esc(app.category)}</span>
${statusLabel ? `<span class="app-chip app-chip--preview">${statusLabel}</span>` : ''}

</div>
<h1 data-i18n="${heroTitleKey}">${esc(EN[heroTitleKey])}</h1>
<p class="app-hero-lead" data-i18n="${heroLeadKey}">${esc(heroLead)}</p>
<div class="app-actions">
<a class="app-btn app-btn--primary" href="/hosting/" ${commonAttr('cta_deploy')}>${esc(EN['app_page.cta_deploy'])}</a>
<a class="app-btn" href="${esc(entry.reference)}" target="_blank" rel="noopener noreferrer" ${commonAttr('cta_guide')}>${esc(EN['app_page.cta_guide'])}</a>
<a class="app-btn" href="${esc(entry.comparison || entry.reference)}" ${commonAttr('cta_compare')}>${esc(EN['app_page.cta_compare'])}</a>
</div>
</div>
</div>
</header>
<div class="container">
<div class="app-facts">
${statusLabel ? `<div class="app-fact"><strong>${statusLabel}</strong></div>` : ''}
<div class="app-fact"><span ${commonAttr('category')}>${esc(EN['app_page.category'])}</span><strong data-i18n="${categoryKey[app.category]}">${esc(app.category)}</strong></div>
<div class="app-fact"><span ${commonAttr('capabilities')}>${esc(EN['app_page.capabilities'])}</span><strong data-i18n="${add(`${key}.fact_count`, `${app.features.length} capabilities`)}">${esc(`${app.features.length} capabilities`)}</strong></div>
</div>
</div>
<nav class="app-toc" aria-label="On this page">
<div class="container"><ul>
${[
  ['overview', 'nav_overview'], ['capabilities', 'nav_capabilities'], ...(workflows.length ? [['workflows', 'nav_workflows']] : []), ['settings', 'nav_settings'], ['compare', 'nav_compare'], ['related', 'nav_related'], ['faq', 'nav_faq'],
].map(([id, k]) => `<li><a href="#${id}" ${commonAttr(k)}>${esc(EN[`app_page.${k}`])}</a></li>`).join('')}
</ul></div>
</nav>
<section class="app-section" id="overview">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('overview_kicker')}>${esc(EN['app_page.overview_kicker'])}</p>${h2(app.id, EN['app_page.overview_title'], 'overview_title', 'overview-title')}</div><p data-i18n="app_page.overview_lead">${esc(EN['app_page.overview_lead'])}</p></div>
<div class="app-overview">
<div class="app-prose">${overview}</div>
<aside class="app-audience">${h3(app.id, EN['app_page.audience_title'], 'audience_title')}<ul>${app.audiences.map((a, i) => {
  const k = add(`${key}.audience_${i}`, a);
  return `<li data-i18n="${k}">${esc(a)}</li>`;
}).join('')}</ul></aside>
</div>
</div>
</section>
<section class="app-section" id="capabilities">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('cap_kicker')}>${esc(EN['app_page.cap_kicker'])}</p>${h2(app.id, EN['app_page.cap_title'], 'cap_title', 'capabilities-title')}</div><p data-i18n="app_page.cap_lead">${esc(EN['app_page.cap_lead'])}</p></div>
<div class="app-toolbar">
<label class="sr-only" for="capabilitySearch" data-i18n="app_page.search">${esc(EN['app_page.search'])}</label>
<input class="app-search" id="capabilitySearch" type="search" placeholder="${esc(EN['app_page.search'])}" data-i18n-attr="placeholder:app_page.search">
<button class="app-btn" type="button" id="capabilityClear" ${commonAttr('clear')}>${esc(EN['app_page.clear'])}</button>
<span class="app-filter-note" id="capabilityCount" role="status" aria-live="polite" data-i18n="app_page.count" data-template="${esc(EN['app_page.count'])}"></span>
</div>
<p class="app-empty-filter" id="capabilityEmpty" hidden data-i18n="app_page.no_matches">${esc(EN['app_page.no_matches'])}</p>
<div class="app-capability-groups">
${groupOrder.map((g) => {
  const meta = customGroups ? customGroups.find((x) => x.id === g) : null;
  const gk = meta ? add(`${key}.group_${g}`, meta.title) : GROUP[g][0];
  const gt = meta ? meta.title : GROUP[g][1];
  return `<section class="app-cap-group" data-cap-group aria-labelledby="cap-${g}"><header><h3 id="cap-${g}" data-i18n="${gk}">${esc(gt)}</h3><span class="app-count">${esc(String(groups[g].length))}</span></header><div class="app-cap-list">${groups[g].map((f, i) => {
  const nk = add(`${key}.feature_${slug(f.name)}`, f.name);
  const desc = featureCopy(f, app);
  const dk = add(`${key}.feature_${slug(f.name)}_desc`, desc);
  return `<article class="app-cap" role="listitem" data-capability><h4><span data-i18n="${nk}">${esc(EN[nk])}</span><span class="app-state${f.status === 'partial' ? ' app-state--partial' : ''}" data-i18n="app_page.state_${f.status}">${esc(EN[`app_page.state_${f.status}`])}</span></h4>${EN[dk] ? `<p data-i18n="${dk}">${esc(EN[dk])}</p>` : ''}</article>`;
}).join('')}</div></section>`;
}).join('')}
</div>
</div>
</section>
${workflows.length ? `<section class="app-section app-section--alt" id="workflows">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('workflow_kicker')}>${esc(EN['app_page.workflow_kicker'])}</p>${h2(app.id, EN['app_page.workflow_title'], 'workflow_title', 'workflows-title')}</div><p data-i18n="app_page.workflow_lead">${esc(EN['app_page.workflow_lead'])}</p></div>
<div class="app-workflows">
${workflows.map((w, i) => {
  const tk = add(`${key}.workflow_${i}_title`, w.title);
  const bk = add(`${key}.workflow_${i}_body`, w.body);
  return `<article class="app-workflow"><div><h3 data-i18n="${tk}">${esc(w.title)}</h3><p data-i18n="${bk}">${esc(w.body)}</p></div></article>`;
}).join('')}
</div>
</div>
</section>` : ''}
<section class="app-section" id="settings">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('settings_kicker')}>${esc(EN['app_page.settings_kicker'])}</p>${h2(app.id, EN['app_page.settings_title'], 'settings_title', 'settings-title')}</div><p data-i18n="app_page.settings_lead">${esc(EN['app_page.settings_lead'])}</p></div>
<article class="app-panel">${h3(app.id, EN['app_page.settings_available'], 'settings_available')}${configHtml}</article>
</div>
</section>
<section class="app-section app-section--alt" id="compare">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('compare_kicker')}>${esc(EN['app_page.compare_kicker'])}</p>${h2(app.id, EN['app_page.compare_title'], 'compare_title', 'compare-title')}</div><p data-i18n="app_page.compare_lead">${esc(EN['app_page.compare_lead'])}</p></div>
<div class="app-compare">
<article class="app-panel"><a class="app-btn" href="${esc(entry.comparison || entry.reference)}">${common('compare_cta')}</a></article>
<article class="app-panel">${h3(app.id, EN['app_page.selfhost_title'], 'selfhost_title')}<p>${common('selfhost_text')}</p></article>
</div>
</div>
</section>
<section class="app-section" id="related">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('related_kicker')}>${esc(EN['app_page.related_kicker'])}</p>${h2(app.id, EN['app_page.related_title'], 'related_title', 'related-title')}</div><p data-i18n="app_page.related_lead">${esc(EN['app_page.related_lead'])}</p></div>
<div class="app-related">${related.map((r) => {
  const summary = publicCopy(r.lead, `${r.title} is part of the General Bots suite.`);
  const rk = add(`apppages.${r.id}.card_summary`, summary);
  return `<a href="${esc(appLink(entriesById.get(r.id)))}"><h3>${esc(r.title)}</h3><p data-i18n="${rk}">${esc(summary)}</p></a>`;
}).join('')}</div>
</div>
</section>
<section class="app-section app-section--alt" id="faq">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('faq_kicker')}>${esc(EN['app_page.faq_kicker'])}</p>${h2(app.id, EN['app_page.faq_title'], 'faq_title', 'faq-title')}</div><p data-i18n="app_page.faq_data_a">${esc(EN['app_page.faq_data_a'])}</p></div>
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
<script defer src="/js/site.min.js?v=8"></script>
<script defer src="/js/app-page.js?v=2"></script>
</body>
</html>
`;
}

for (const app of DATA.apps) {
  const out = path.join(ROOT, app.id, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const link = esc(appLink(entriesById.get(app.id)));
  const title = esc(app.title);
  const markup = guidePages.has(app.id) ? page(app) : `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | General Bots Features</title>
  <meta name="robots" content="noindex, follow">
  <meta http-equiv="refresh" content="0; url=${link}">
  <link rel="canonical" href="${link}">
</head>
<body><main><a href="${link}">${title} · General Bots</a></main></body>
</html>
`;
  fs.writeFileSync(out, markup);
}

function directoryPage() {
  const appPages = new Map(DATA.apps.map(app => [app.id, app]));
  const categories = [
    ['ai', 'app_page.category_ai', 'AI & Assistants'],
    ['office', 'app_page.category_office', 'Office & Productivity'],
    ['business', 'app_page.category_business', 'Business'],
    ['dev', 'app_page.category_dev', 'Development'],
    ['system', 'app_page.category_system', 'System & Tools'],
  ];
  const catalogDescription = 'Explore General Bots Standard apps for AI, office work, customer operations and development.';
  const card = entry => {
    const page = appPages.get(entry.id);
    const inGuide = guidePages.has(entry.id);
    const title = page?.title || entry.title;
    const summary = inGuide ? publicCopy(page.lead, entry.description) : entry.description;
    const search = [entry.id, entry.title, entry.keywords, entry.description, summary].join(' ');
    const titleAttr = page ? ` data-i18n="apps.${entry.id}.title"` : '';
    const summaryAttr = inGuide ? ` data-i18n="apppages.${entry.id}.hero_lead"` : ` data-i18n="standard.catalog_extra_${entry.id.replaceAll('-', '_')}"`;
    return `          <a class="st-directory-card" href="${esc(appLink(entry))}" data-search="${esc(search)}">
            <strong${titleAttr}>${esc(title)}</strong>
            <p${summaryAttr}>${esc(summary)}</p>
            <span class="st-card-meta">
              <span>${entry.preview ? '<span class="st-card-preview" data-i18n="app_page.preview">Preview</span>' : ''}</span>
              <span data-i18n="${inGuide ? 'standard.catalog_guide' : 'standard.catalog_reference'}">${inGuide ? 'Standard guide' : 'Feature reference'}</span>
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
      <h2 id="dir-${id}" data-i18n="${key}">${esc(title)}</h2>
      <div class="st-directory-grid">
${entries.map(card).join('\n')}
      </div>
    </section>`;
  }).join('\n');
  const title = 'App directory | General Bots Standard';
  return `<!DOCTYPE html>
<html lang="en" data-theme="system">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title data-i18n="standard.catalog_meta_title">${title}</title>
  <meta name="description" data-i18n="standard.catalog_meta_description" content="${catalogDescription}">
  <link rel="canonical" href="https://standard.generalbots.org/apps/">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${catalogDescription}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://standard.generalbots.org/apps/">
  <meta property="og:image" content="https://standard.generalbots.org/img/standard/workspace.webp">
  <link rel="icon" href="/favicon.ico">
  <link rel="stylesheet" href="/css/site.min.css?v=8">
  <link rel="stylesheet" href="/css/design-system.css">
  <link rel="stylesheet" href="/css/standard.css">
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
        <a class="st-link" href="https://generalbots.github.io/features-website/"><span data-i18n="standard.compare">Compare capabilities</span> <span class="st-diag" aria-hidden="true">→</span></a>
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
      <p class="st-directory-count" role="status" data-directory-count></p>
    </div>
    <p class="st-directory-note" data-i18n="standard.catalog_scope">The directory includes workspace tools from the Rust launcher registry. Open a Standard guide or go to the feature reference for capability details.</p>
    <p class="st-directory-note" data-i18n="standard.catalog_availability">Apps marked Preview appear when Preview mode is enabled. Availability also depends on the deployment and connected services.</p>
    <p class="st-empty" data-directory-empty hidden data-i18n="standard.catalog_empty">No apps match. Try another search or category.</p>
    <div id="catalog-entries">
${categorySections}
    </div>
    <p class="st-directory-note"><a class="st-link" href="https://github.com/generalbots/generalbots/tree/${CATALOG.product_commit}/botserver/src/apps/registry"><span data-i18n="standard.catalog_source">View the app registry on GitHub</span> <span class="st-diag" aria-hidden="true">→</span></a></p>
  </main>
  <div hx-get="/partials/footer.html" hx-swap="innerHTML" hx-trigger="load"></div>
  <script defer src="/lite/vendor/htmx.min.js"></script>
  <script defer src="/js/site.min.js?v=9"></script>
  <script defer src="/js/standard.js"></script>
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
