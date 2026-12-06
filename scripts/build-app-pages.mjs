#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/app-pages.json'), 'utf8'));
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
  'app_page.overview_lead': 'A source-backed profile of the app’s role, implementation and operating boundaries.',
  'app_page.audience_title': 'Who it is for',
  'app_page.audience_ops': 'Operations and delivery teams',
  'app_page.audience_builders': 'Builders and power users',
  'app_page.audience_admin': 'IT, security and workspace administrators',
  'app_page.overview_source': 'This page uses the app registry, mounted Rust route registrations, the shipped suite interface, BotBook and the public capability dataset. Availability varies by product profile, edition and connected services.',
  'app_page.profile_title': 'At a glance',
  'app_page.screens_kicker': 'Interface',
  'app_page.screens_title': 'Inside the workspace',
  'app_page.screens_lead': 'Captures and detail crops show the real control vocabulary used by the app. Sample content is synthetic.',
  'app_page.screen_primary': 'Primary workspace view',
  'app_page.screen_nav': 'Navigation, status and toolbar detail',
  'app_page.screen_content': 'Content and action detail',
  'app_page.screen_note': 'Images are interface captures published with this site. Open the live app before relying on a control, label or sample state.',
  'app_page.cap_kicker': 'Feature inventory',
  'app_page.cap_title': 'What you can actually do',
  'app_page.cap_lead': 'Every capability in the audited inventory is listed below. Partial implementations stay visibly marked; this is not a three-card summary.',
  'app_page.search': 'Filter capabilities…',
  'app_page.clear': 'Clear',
  'app_page.count': '%shown% of %total% capabilities',
  'app_page.no_matches': 'No capability matches this filter.',
  'app_page.state_shipped': 'Shipped',
  'app_page.state_partial': 'Partial',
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
  'app_page.workflow_title': 'Workflows to verify end to end',
  'app_page.workflow_lead': 'These are the concrete paths an evaluator should be able to reproduce in the running suite, including prerequisites and expected outcomes.',
  'app_page.settings_kicker': 'Configuration',
  'app_page.settings_title': 'Settings and deployment responsibilities',
  'app_page.settings_lead': 'What a user can configure is separated from what the deployment or an external service must provide.',
  'app_page.settings_available': 'User-visible configuration',
  'app_page.settings_none': 'No dedicated app-level settings screen was found in the audited UI. Access, deployment and connected-service policy still apply.',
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
  'app_page.access_lead': 'Shortcuts are listed only when the app documentation or source defines them. The page itself is keyboard and screen-reader friendly.',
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
  'app_page.phone_evidence': 'BotBook phone behavior',
  'app_page.phone_none': 'The audited BotBook page does not define dedicated phone behavior for this app. The public page remains responsive; verify the app’s target viewport before deployment.',
  'app_page.localization': 'The suite can serve its UI through per-locale catalogs, while user-authored records, provider output and some technical identifiers remain in their source language.',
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
  'app_page.compare_kicker': 'Evaluation',
  'app_page.compare_title': 'A factual basis for comparison',
  'app_page.compare_lead': 'Capability rows can be compared with the alternatives below. The page does not claim market superiority or reproduce vendor marketing.',
  'app_page.compare_set': 'Evaluation set',
  'app_page.compare_note': 'The detailed matrix records Shipped, Partial, Advantage, Parity and Gap states with a source on every General Bots row. Treat competitor plan and region differences as part of the comparison.',
  'app_page.compare_cta': 'Open the capability comparison ↗',
  'app_page.selfhost_title': 'Deployment control',
  'app_page.selfhost_text': 'General Bots is MIT-licensed and can run on infrastructure you control. This app inherits the suite’s identity, storage and integration boundaries; verify the specific components it requires.',
  'app_page.related_kicker': 'Continue',
  'app_page.related_title': 'Related apps and next steps',
  'app_page.related_lead': 'Follow the working context rather than an arbitrary card grid.',
  'app_page.faq_kicker': 'Questions',
  'app_page.faq_title': 'Frequently asked questions',
  'app_page.faq_status_q': 'Is this app supported?',
  'app_page.faq_status_a': 'Its support state is shown at the top of this page. A Supported label is not a guarantee that every capability is available in every edition; Partial and deployment-conditional items remain explicit below.',
  'app_page.faq_selfhost_q': 'Can this app be self-hosted?',
  'app_page.faq_selfhost_a': 'General Bots is MIT-licensed and designed for self-hosted or managed deployment. Check the configuration and dependency notes for the services this app needs.',
  'app_page.faq_data_q': 'Where do the capability and API facts come from?',
  'app_page.faq_data_a': 'The app registry, mounted Rust routes, the shipped suite UI, BotBook and the public capability inventory. Source commits and file references are listed at the bottom of the page.',
  'app_page.faq_phone_q': 'Does this page work on a phone?',
  'app_page.faq_phone_a': 'The page is responsive from 360 px and supports light and dark themes. Dedicated app behavior on a phone is documented separately where the audited source provides it.',
  'app_page.final_title': 'Bring this app into one governed workspace.',
  'app_page.final_text': 'Run the suite on infrastructure you control, connect the services this app needs, and verify the workflow against your own data.',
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
  } else if (key.startsWith('apppages.') && EN[key] !== value) {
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
  const metaDesc = add(`${key}.meta_description`, `${app.title}: ${app.shipped_count} shipped and ${app.partial_count} partial capabilities, with workflows, configuration, API routes, accessibility and limits for ${app.title} in General Bots.`);
  const ogDesc = EN[metaDesc];
  const statusLabel = app.status.startsWith('Supported') ? common('supported') : common('preview');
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
  const partial = app.features.filter((f) => f.status === 'partial');
  const evidence = uniqueEvidence(app);
  const related = app.related.map((id) => DATA.apps.find((x) => x.id === id)).filter(Boolean);
  const heroTitleKey = add(`apps.${app.id}.hero_title`, app.hero_title);
  const heroLeadKey = add(`appfacts.${app.id}.summary`, app.lead);
  const statusAudience = app.audiences.join(', ');
  const overview = [
    ...(app.overview ? [p(app.id, app.overview, 'overview_app')] : []),
    p(app.id, `${app.title} is part of the ${app.category} group in General Bots. Its audited inventory contains ${app.features.length} app-specific capabilities: ${app.shipped_count} documented as shipped and ${app.partial_count} marked Partial. The app is owned by the ${app.owner} team and opens at ${app.route} inside the suite.`, 'overview_p1'),
    p(app.id, `It is designed for ${statusAudience}. The page below connects that product role to concrete workflows, configuration dependencies, API routes and operating limits instead of reducing the app to a short feature card.`, 'overview_p2'),
    `<p>${common('overview_source')}</p>`,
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
        return `<li><strong data-i18n="${k}">${esc(f.name)}</strong> — ${esc(f.description)}</li>`;
      }).join('')}</ul>`
    : `<p>${common('settings_none')}</p>`;
  const deploymentTrust = app.trust.filter((x) => /require|deployment|deploy|edition|service|incus|docker|auth|permission|preview|support|server|external|instance|cloud|browser|token|storage/i.test(x)).slice(0, 5);
  const faq = [
    [add(`${key}.faq_status_q`, `Is ${app.title} supported?`), add(`app_page.faq_status_a`, COMMON['app_page.faq_status_a'])],
    [add(`${key}.faq_selfhost_q`, `Can ${app.title} be self-hosted?`), 'app_page.faq_selfhost_a'],
    [add(`${key}.faq_data_q`, `Where do the ${app.title} capability and API facts come from?`), 'app_page.faq_data_a'],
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
<meta property="og:image" content="https://standard.generalbots.org${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/webp">
<meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="index, follow">
<link rel="icon" type="image/x-icon" href="/favicon.ico">
<link rel="icon" type="image/svg+xml" href="/logo.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/css/site.min.css?v=8">
<link rel="stylesheet" href="/css/design-system.css">
<link rel="stylesheet" href="/css/app-page.css?v=4">
<script>try{document.documentElement.dataset.theme=localStorage.getItem("gb-theme")||"system"}catch(e){}</script>
<link rel="alternate" hreflang="x-default" href="https://standard.generalbots.org/${app.id}/">
${LANGS.filter((l) => l !== 'pt' || true).map((l) => `<link rel="alternate" hreflang="${l}" href="https://standard.generalbots.org/${l}/${app.id}/">`).join('\n')}
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: app.title,
  applicationCategory: 'BusinessApplication',
  applicationSuite: 'General Bots',
  operatingSystem: 'Web',
  description: ogDesc,
  url: `https://standard.generalbots.org/${app.id}/`,
  isPartOf: { '@type': 'WebSite', name: 'General Bots', url: 'https://standard.generalbots.org' },
  featureList: app.features.slice(0, 30).map((f) => f.name),
})}</script>
</head>
<body class="app-page">
<a href="#main-content" class="sr-only skip-link app-skip" ${commonAttr('skip')}>${esc(EN['app_page.skip'])}</a>
<div hx-get="/partials/header.html" hx-swap="innerHTML" hx-trigger="load"></div>
<main id="main-content">
<div class="container">
<nav class="app-breadcrumb" aria-label="Breadcrumb" data-i18n-attr="aria-label:app_page.breadcrumb">
<ol><li><a href="/" ${commonAttr('breadcrumb_home')}>${esc(EN['app_page.breadcrumb_home'])}</a></li><li><a href="/apps/" ${commonAttr('breadcrumb_apps')}>${esc(EN['app_page.breadcrumb_apps'])}</a></li><li aria-current="page" data-i18n="apps.${app.id}.title">${esc(app.title)}</li></ol>
</nav>
</div>
<header class="app-hero">
<div class="container app-hero-grid">
<div>
<div class="app-eyebrow-row">
<span class="app-eyebrow" data-i18n="${categoryKey[app.category]}">${esc(app.category)}</span>
<span class="app-chip${app.status.startsWith('Supported') ? '' : ' app-chip--preview'}">${statusLabel}</span>
${app.status.startsWith('Supported') ? '' : `<span class="app-eyebrow" ${commonAttr('alpha')}>${esc(EN['app_page.alpha'])}</span>`}
</div>
<h1 data-i18n="${heroTitleKey}">${esc(EN[heroTitleKey])}</h1>
<p class="app-hero-lead" data-i18n="${heroLeadKey}">${esc(EN[heroLeadKey])}</p>
<div class="app-actions">
<a class="app-btn app-btn--primary" href="/hosting/" ${commonAttr('cta_deploy')}>${esc(EN['app_page.cta_deploy'])}</a>
<a class="app-btn" href="https://docs.generalbots.org/" target="_blank" rel="noopener noreferrer" ${commonAttr('cta_guide')}>${esc(EN['app_page.cta_guide'])}</a>
<a class="app-btn" href="#capabilities" ${commonAttr('cta_compare')}>${esc(EN['app_page.cta_compare'])}</a>
</div>
<p class="app-source-note"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg><span><span data-i18n="app_page.source_audited">Source audited</span> 2026-12-05 · <span data-i18n="app_page.product_label">product</span> ${PRODUCT.slice(0, 12)} · <span data-i18n="app_page.site_label">site</span> ${SITE_COMMIT.slice(0, 12)}</span></p>
</div>
<figure class="app-hero-media">
<img src="${screenshot}" alt="${esc(app.title)}" data-i18n-attr="alt:${screenAlt}" width="1440" height="900" fetchpriority="high" decoding="async">
<figcaption>${common('screen_primary')} · ${esc(app.title)}</figcaption>
</figure>
</div>
</header>
<div class="container">
<div class="app-facts">
<div class="app-fact"><span ${commonAttr('status')}>${esc(EN['app_page.status'])}</span><strong>${statusLabel}</strong></div>
<div class="app-fact"><span ${commonAttr('capabilities')}>${esc(EN['app_page.capabilities'])}</span><strong data-i18n="${add(`${key}.fact_count`, `${app.features.length} capabilities · ${app.partial_count} partial`)}">${esc(`${app.features.length} capabilities · ${app.partial_count} partial`)}</strong></div>
<div class="app-fact"><span ${commonAttr('suite_route')}>${esc(EN['app_page.suite_route'])}</span><strong><code>${esc(app.route)}</code></strong></div>
<div class="app-fact"><span ${commonAttr('owner')}>${esc(EN['app_page.owner'])}</span><strong>${esc(app.owner)}</strong></div>
</div>
</div>
<nav class="app-toc" aria-label="On this page">
<div class="container"><ul>
${[
  ['overview', 'nav_overview'], ['screens', 'nav_screens'], ['capabilities', 'nav_capabilities'], ['workflows', 'nav_workflows'], ['settings', 'nav_settings'], ['api', 'nav_api'], ['accessibility', 'nav_access'], ['mobile', 'nav_mobile'], ['limits', 'nav_limits'], ['compare', 'nav_compare'], ['related', 'nav_related'], ['faq', 'nav_faq'],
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
<section class="app-section app-section--alt" id="screens">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('screens_kicker')}>${esc(EN['app_page.screens_kicker'])}</p>${h2(app.id, EN['app_page.screens_title'], 'screens_title', 'screens-title')}</div><p data-i18n="${screensLeadKey}">${esc(screensLead)}</p></div>
<div class="${gallery ? 'app-gallery app-gallery--states' : 'app-gallery'}">
${gallery ? gallery.map((item, i) => {
  const ck = add(`${key}.gallery_${i}_caption`, item.caption);
  const ak = add(`${key}.gallery_${i}_alt`, item.alt);
  return `<figure class="app-shot"><img src="${esc(item.image)}" alt="${esc(item.alt)}" data-i18n-attr="alt:${ak}" width="1440" height="900" loading="lazy" decoding="async"><figcaption data-i18n="${ck}">${esc(item.caption)}</figcaption></figure>`;
}).join('') : `<figure class="app-shot"><img src="/img/apps/${app.id}/screen.webp" alt="${esc(app.title)}" data-i18n-attr="alt:${screenAlt}" width="1440" height="900" loading="lazy" decoding="async"><figcaption>${common('screen_primary')}</figcaption></figure>
<div class="app-gallery-stack">
<figure class="app-shot"><img src="/img/apps/${app.id}/screen-detail-1.webp" alt="${esc(app.title)}" data-i18n-attr="alt:${screenAlt}" width="960" height="600" loading="lazy" decoding="async"><figcaption>${common('screen_nav')}</figcaption></figure>
<figure class="app-shot"><img src="/img/apps/${app.id}/screen-detail-2.webp" alt="${esc(app.title)}" data-i18n-attr="alt:${screenAlt}" width="960" height="600" loading="lazy" decoding="async"><figcaption>${common('screen_content')}</figcaption></figure>
</div>`}
</div>
<p class="app-gallery-note" data-i18n="${galleryNoteKey}">${esc(galleryNote)}</p>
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
  const dk = add(`${key}.feature_${slug(f.name)}_desc`, f.description);
  return `<article class="app-cap" role="listitem" data-capability><h4><span data-i18n="${nk}">${esc(EN[nk])}</span><span class="app-state${f.status === 'partial' ? ' app-state--partial' : ''}" data-i18n="app_page.state_${f.status}">${esc(EN[`app_page.state_${f.status}`])}</span></h4><p data-i18n="${dk}">${esc(EN[dk])}</p></article>`;
}).join('')}</div></section>`;
}).join('')}
</div>
</div>
</section>
<section class="app-section app-section--alt" id="workflows">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('workflow_kicker')}>${esc(EN['app_page.workflow_kicker'])}</p>${h2(app.id, EN['app_page.workflow_title'], 'workflow_title', 'workflows-title')}</div><p data-i18n="app_page.workflow_lead">${esc(EN['app_page.workflow_lead'])}</p></div>
<div class="app-workflows">
${app.workflows.map((w, i) => {
  const tk = add(`${key}.workflow_${i}_title`, w.title);
  const bk = add(`${key}.workflow_${i}_body`, w.body);
  return `<article class="app-workflow"><div><h3 data-i18n="${tk}">${esc(w.title)}</h3><p data-i18n="${bk}">${esc(w.body)}</p></div></article>`;
}).join('')}
</div>
</div>
</section>
<section class="app-section" id="settings">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('settings_kicker')}>${esc(EN['app_page.settings_kicker'])}</p>${h2(app.id, EN['app_page.settings_title'], 'settings_title', 'settings-title')}</div><p data-i18n="app_page.settings_lead">${esc(EN['app_page.settings_lead'])}</p></div>
<div class="app-split">
<article class="app-panel">${h3(app.id, EN['app_page.settings_available'], 'settings_available')}${configHtml}</article>
<article class="app-panel">${h3(app.id, EN['app_page.deployment'], 'deployment')}<ul>${deploymentTrust.length ? deploymentTrust.map((t, i) => {
  const k = add(`${key}.trust_${slug(t).slice(0, 24)}_${i}`, t);
  return `<li data-i18n="${k}">${esc(t)}</li>`;
}).join('') : `<li>${common('overview_source')}</li>`}</ul></article>
</div>
</div>
</section>
<section class="app-section app-section--alt" id="api">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('api_kicker')}>${esc(EN['app_page.api_kicker'])}</p>${h2(app.id, EN['app_page.api_title'], 'api_title', 'api-title')}</div><p data-i18n="app_page.api_lead">${esc(EN['app_page.api_lead'])}</p></div>
<p data-i18n="${routeCountText}">${esc(EN[routeCountText])}</p>
${app.routes.length ? routeTable(app.routes.slice(0, 10)) : `<p class="app-callout">${common('no_routes')}</p>`}
${app.routes.length > 10 ? `<details class="app-details"><summary>${common('additional_routes')} (<span data-i18n="${add(`${key}.other_routes`, String(app.routes.length))}">${app.routes.length}</span>)</summary>${routeTable(app.routes.slice(10))}</details>` : ''}
<p class="app-source-note"><a href="https://docs.generalbots.org/08-rest-api-tools/generated/api.html" target="_blank" rel="noopener noreferrer">${common('api_docs')}</a></p>
</div>
</section>
<section class="app-section" id="accessibility">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('access_kicker')}>${esc(EN['app_page.access_kicker'])}</p>${h2(app.id, EN['app_page.access_title'], 'access_title', 'access-title')}</div><p data-i18n="app_page.access_lead">${esc(EN['app_page.access_lead'])}</p></div>
${keyboard}
<div class="app-split" style="margin-top:22px">
<article class="app-panel">${h3(app.id, EN['app_page.access_checks'], 'access_checks')}<ul>${['access_check_1', 'access_check_2', 'access_check_3', 'access_check_4'].map((k) => `<li>${common(k)}</li>`).join('')}</ul></article>
<article class="app-panel">${h3(app.id, EN['app_page.mobile_title'], 'mobile_title')}<p>${common('localization')}</p></article>
</div>
</div>
</section>
<section class="app-section app-section--alt" id="mobile">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('mobile_kicker')}>${esc(EN['app_page.mobile_kicker'])}</p>${h2(app.id, EN['app_page.mobile_title'], 'mobile_title_2', 'mobile-title')}</div><p data-i18n="app_page.mobile_lead">${esc(EN['app_page.mobile_lead'])}</p></div>
<div class="app-split">
<article class="app-panel">${h3(app.id, EN['app_page.phone_evidence'], 'phone_evidence')}<p data-i18n="${phoneKey}">${esc(EN[phoneKey])}</p></article>
<article class="app-panel">${h3(app.id, EN['app_page.localization'], 'localization')}<p>${common('localization')}</p></article>
</div>
</div>
</section>
<section class="app-section" id="limits">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('limits_kicker')}>${esc(EN['app_page.limits_kicker'])}</p>${h2(app.id, EN['app_page.limits_title'], 'limits_title', 'limits-title')}</div><p data-i18n="app_page.limits_lead">${esc(EN['app_page.limits_lead'])}</p></div>
<div class="app-split">
<article class="app-panel">${h3(app.id, EN['app_page.partial_title'], 'partial_title')}${partial.length ? `<ul>${partial.map((f, i) => {
  const nk = add(`${key}.feature_${slug(f.name)}`, f.name);
  const dk = add(`${key}.feature_${slug(f.name)}_desc`, f.description);
  return `<li><strong data-i18n="${nk}">${esc(EN[nk] || f.name)}</strong> — <span data-i18n="${dk}">${esc(EN[dk] || f.description)}</span></li>`;
}).join('')}</ul>` : `<p data-i18n="app_page.partial_none">${esc(EN['app_page.partial_none'])}</p>`}</article>
<article class="app-panel">${h3(app.id, EN['app_page.trust_title'], 'trust_title')}<ul>${app.trust.slice(0, 8).map((t, i) => {
  const k = add(`${key}.trust_${slug(t).slice(0, 24)}_${i}`, t);
  return `<li data-i18n="${k}">${esc(t)}</li>`;
}).join('')}</ul></article>
</div>
<div class="app-panel" style="margin-top:28px">${h3(app.id, EN['app_page.troubleshoot_title'], 'troubleshoot_title')}<ul>${['troubleshoot_1', 'troubleshoot_2', 'troubleshoot_3', 'troubleshoot_4'].map((k) => `<li>${common(k)}</li>`).join('')}</ul></div>
</div>
</section>
<section class="app-section app-section--alt" id="compare">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('compare_kicker')}>${esc(EN['app_page.compare_kicker'])}</p>${h2(app.id, EN['app_page.compare_title'], 'compare_title', 'compare-title')}</div><p data-i18n="app_page.compare_lead">${esc(EN['app_page.compare_lead'])}</p></div>
<div class="app-compare">
<article class="app-panel">${h3(app.id, EN['app_page.compare_set'], 'compare_set')}<div class="app-compare-list">${app.competitors.map((c) => `<span>${esc(c)}</span>`).join('')}</div><p>${common('compare_note')}</p><a class="app-btn" href="https://features.generalbots.org/apps/${app.id}.html" target="_blank" rel="noopener noreferrer">${common('compare_cta')}</a></article>
<article class="app-panel">${h3(app.id, EN['app_page.selfhost_title'], 'selfhost_title')}<p>${common('selfhost_text')}</p><p><strong>${app.shipped_count}</strong> ${common('state_shipped')} · <strong>${app.partial_count}</strong> ${common('state_partial')}</p></article>
</div>
</div>
</section>
<section class="app-section" id="related">
<div class="container">
<div class="app-section-head"><div><p class="app-kicker" ${commonAttr('related_kicker')}>${esc(EN['app_page.related_kicker'])}</p>${h2(app.id, EN['app_page.related_title'], 'related_title', 'related-title')}</div><p data-i18n="app_page.related_lead">${esc(EN['app_page.related_lead'])}</p></div>
<div class="app-related">${related.map((r) => `<a href="/${r.id}/"><h3 data-i18n="apps.${r.id}.title">${esc(r.title)}</h3><p data-i18n="appfacts.${r.id}.summary">${esc(r.lead)}</p></a>`).join('')}</div>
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
<div class="app-actions"><a class="app-btn app-btn--primary" href="/hosting/" ${commonAttr('cta_deploy')}>${esc(EN['app_page.cta_deploy'])}</a><a class="app-btn" href="https://github.com/generalbots/generalbots" target="_blank" rel="noopener noreferrer">${common('inspect_source')}</a></div>
</div>
</section>
<div class="container">
<footer class="app-page-footer-note">
<p><span data-i18n="app_page.footer_verified">${esc(EN['app_page.footer_verified'])}</span> · <span data-i18n="app_page.footer_product">${esc(EN['app_page.footer_product'])}</span> <code>${PRODUCT}</code> · <span data-i18n="app_page.footer_site">${esc(EN['app_page.footer_site'])}</span> <code>${SITE_COMMIT}</code></p>
<details><summary><span data-i18n="app_page.footer_sources">${esc(EN['app_page.footer_sources'])}</span></summary><ul>${evidence.map((e) => `<li>${sourceLink(e)}</li>`).join('')}</ul></details>
</footer>
</div>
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
  fs.writeFileSync(out, page(app));
  console.log('wrote', app.id, out);
}

function directoryPage() {
  const categories = ['AI & Assistants', 'Office & Productivity', 'Business', 'Development', 'System & Tools'];
  const groupKey = {
    'AI & Assistants': 'app_page.category_ai',
    'Office & Productivity': 'app_page.category_office',
    Business: 'app_page.category_business',
    Development: 'app_page.category_dev',
    'System & Tools': 'app_page.category_system',
  };
  const countLabel = add('app_page.directory_count', 'capabilities');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title data-i18n="nav.apps">Apps | General Bots</title>
<meta name="description" content="All General Bots apps, with source-backed capability inventories, workflows, API surfaces and deployment limits.">
<link rel="canonical" href="https://standard.generalbots.org/apps/">
<meta property="og:title" content="Apps | General Bots">
<meta property="og:description" content="All General Bots apps, with source-backed capability inventories, workflows, API surfaces and deployment limits.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://standard.generalbots.org/apps/">
<meta property="og:image" content="https://standard.generalbots.org/og-image.png">
<link rel="icon" type="image/x-icon" href="/favicon.ico">
<link rel="icon" type="image/svg+xml" href="/logo.svg">
<link rel="stylesheet" href="/css/site.min.css?v=8">
<link rel="stylesheet" href="/css/design-system.css">
<link rel="stylesheet" href="/css/app-page.css?v=4">
<script>try{document.documentElement.dataset.theme=localStorage.getItem("gb-theme")||"system"}catch(e){}</script>
</head>
<body class="app-page">
<a href="#main-content" class="sr-only skip-link app-skip" ${commonAttr('skip')}>${esc(EN['app_page.skip'])}</a>
<div hx-get="/partials/header.html" hx-swap="innerHTML" hx-trigger="load"></div>
<main id="main-content">
<header class="app-hero"><div class="container app-hero-grid"><div><div class="app-eyebrow-row"><span class="app-eyebrow" data-i18n="nav.apps">Apps</span><span class="app-chip" data-i18n="app_page.supported">Supported and Preview</span></div><h1 data-i18n="nav.apps">All apps</h1><p class="app-hero-lead" data-i18n="apps.index.sub">Every General Bots app, with its complete source-backed profile.</p><div class="app-actions"><a class="app-btn app-btn--primary" href="/hosting/" ${commonAttr('cta_deploy')}>${esc(EN['app_page.cta_deploy'])}</a><a class="app-btn" href="https://docs.generalbots.org/" target="_blank" rel="noopener noreferrer" ${commonAttr('cta_guide')}>${esc(EN['app_page.cta_guide'])}</a></div></div><div class="app-panel"><p class="app-kicker" data-i18n="app_page.profile_title">At a glance</p><p><strong>${DATA.apps.length}</strong> <span data-i18n="nav.apps">Apps</span></p><p><strong>${DATA.apps.reduce((n, app) => n + app.features.length, 0)}</strong> <span data-i18n="${countLabel}">${esc(EN[countLabel])}</span></p><p><strong>${DATA.apps.reduce((n, app) => n + app.routes.length, 0)}</strong> <span data-i18n="${add('app_page.directory_routes', 'documented routes')}">${esc(EN[add('app_page.directory_routes', 'documented routes')])}</span></p></div></div></header>
<section class="app-section"><div class="container">
${categories.map((category) => `<section aria-labelledby="dir-${slug(category)}" style="margin-bottom:48px"><div class="app-section-head"><div><p class="app-kicker">${esc(String(DATA.apps.filter((a) => a.category === category).length))}</p><h2 id="dir-${slug(category)}" data-i18n="${groupKey[category]}">${esc(category)}</h2></div></div><div class="app-related" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:0">${DATA.apps.filter((a) => a.category === category).map((a) => `<a href="/${a.id}/"><h3 data-i18n="apps.${a.id}.title">${esc(a.title)}</h3><p data-i18n="appfacts.${a.id}.summary">${esc(a.lead)}</p><p><strong>${a.features.length}</strong> <span data-i18n="${countLabel}">${esc(EN[countLabel])}</span></p></a>`).join('')}</div></section>`).join('')}
</div></section>
</main>
<div hx-get="/partials/footer.html" hx-swap="innerHTML" hx-trigger="load"></div>
<script defer src="/lite/vendor/htmx.min.js"></script>
<script defer src="/js/site.min.js?v=8"></script>
</body>
</html>`;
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
console.log(`apps=${DATA.apps.length} new_keys=${Object.keys(used).length} catalogs=${LANGS.length + 1}`);
