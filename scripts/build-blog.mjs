#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { figure } from './workflow-figure.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const base = 'https://standard.generalbots.org';
const defaultEdition = '2026-12-07';
const entries = JSON.parse(fs.readFileSync(path.join(root, 'data/blog-index.json')))
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const text = (key, value) => `<span data-i18n="standard.${key}">${esc(value)}</span>`;
const key = entry => 'article_' + entry.slug.replaceAll('-', '_');
const route = entry => '/blog/' + entry.slug + '/';
const copy = entry => JSON.parse(fs.readFileSync(path.join(root, 'lang/blog', entry.slug, 'en.json')));
const strings = JSON.parse(fs.readFileSync(path.join(root, 'lang/en.json')));
const photo = entry => '/img/standard/' + entry.photo + '.webp';
const thumbnail = entry => '/img/standard/thumbs/' + path.basename(photo(entry));
const header = `<div class="st-header" hx-get="/partials/header.html" hx-trigger="load" hx-swap="innerHTML"><nav class="st-container st-header-fallback"><a href="/">General Bots Standard</a><a href="/blog/">${text('journal', 'Journal')}</a><a href="/apps/">${text('nav_apps_short', 'Apps')}</a></nav></div>`;
const journalName = 'General Bots Standard Journal';
const journalLead = 'Technical articles on AI operations, enterprise software and the decisions behind a self-hosted workspace.';

function layout(url, title, description, metaKey, descriptionKey, schema, main, article) {
  return `<!doctype html>
<html lang="en" data-theme="system">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title data-i18n="standard.${metaKey}">${esc(title)}</title>
  <meta name="description" data-i18n="standard.${descriptionKey}" content="${esc(description)}">
  <link rel="canonical" href="${base + url}">
  <meta property="og:type" content="${article ? 'article' : 'website'}">
  <meta property="og:locale" content="en_US">
  <meta property="og:title" data-i18n="standard.${metaKey}" content="${esc(title)}">
  <meta property="og:description" data-i18n="standard.${descriptionKey}" content="${esc(description)}">
  <meta property="og:url" content="${base + url}">
  <meta property="og:image" content="${schema.image}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="alternate" type="application/rss+xml" href="/feed.xml" title="${journalName}">
  <link rel="icon" href="/favicon.ico">
  <link rel="stylesheet" href="/css/site.min.css?v=12">
  <link rel="stylesheet" href="/css/design-system.css?v=11">
  <link rel="stylesheet" href="/css/standard.css">
  <link rel="stylesheet" href="/css/journal.css">
  <link rel="stylesheet" href="/css/workflow-figure.css">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
  <script src="/js/standard-theme.js"></script>
</head>
<body class="standard-page">
  <a class="st-skip" href="#main-content" data-i18n="common.skip_to_content">Skip to content</a>
  ${header}
  <main id="main-content">${main}</main>
  <div hx-get="/partials/footer.html" hx-trigger="load" hx-swap="innerHTML"></div>
  <script defer src="/lite/vendor/htmx.min.js"></script>
  <script defer src="/js/site.min.js?v=14"></script>
</body>
</html>
`;
}
const author = { '@type': 'Organization', name: 'General Bots', url: 'https://generalbots.org/' };
function article(entry) {
  const editionDate = entry.updated || defaultEdition;
  const { title, subtitle, body } = copy(entry);
  const prefix = key(entry);
  const url = route(entry);
  const schema = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: title, description: subtitle,
    author, publisher: author, datePublished: entry.date, dateModified: editionDate, image: base + photo(entry),
    mainEntityOfPage: base+url, isPartOf: { '@type': 'Blog', url: base+'/blog/' },
    isBasedOn: 'https://pragmatismo.com.br'+url,
  };
  const main = `<article class="journal-article st-container">
    <header class="journal-mast">
      <div>
        <a class="st-link" href="/blog/">← ${text('journal', 'Journal')}</a>
        <h1>${text(prefix+'_title', title)}</h1>
        <p class="journal-deck">${text(prefix+'_subtitle', subtitle)}</p>
        <p class="journal-byline">General Bots · ${text('journal_updated', 'Updated')} <time datetime="${editionDate}">${editionDate}</time></p>
      </div>
      <img src="${photo(entry)}" width="1120" height="630" fetchpriority="high" decoding="async"
           alt="${esc(strings[entry.photoAlt])}" data-i18n-attr="alt:${entry.photoAlt}">
    </header>
    ${figure(entry.slug)}
    <div class="journal-prose" data-blog-body lang="en" data-blog-slug="${entry.slug}" data-loaded-lang="en">${body}</div>
    <footer class="journal-reading"><h2>${text('journal_reading', 'Further reading')}</h2>
      <a href="${esc(entry.href)}">${text(prefix+'_reference', entry.label)} <span aria-hidden="true">→</span></a>
      <a href="https://github.com/generalbots/website/blob/main/blog/${entry.slug}/index.html">${text('journal_original', 'Original Pragmatismo article in the General Bots archive')} <span aria-hidden="true">↗</span></a>
    </footer></article>`;
  return layout(url, title + ' | ' + journalName, subtitle, prefix+'_meta', prefix+'_subtitle', schema, main, true);
}
for (const entry of entries) fs.writeFileSync(path.join(root, route(entry), 'index.html'), article(entry));

const cards = entries.map(entry => {
  const { title, subtitle } = copy(entry);
  return `<li>
    <img src="${thumbnail(entry)}" alt="" width="448" height="252" loading="lazy" decoding="async">
    <div>
      <time datetime="${entry.date}">${entry.date}</time>
      <h2><a href="${route(entry)}">${text(key(entry)+'_title',title)}</a></h2>
      <p>${text(key(entry)+'_subtitle',subtitle)}</p>
    </div>
  </li>`;
});
const hub = `<header class="st-container journal-mast"><div><p class="st-kicker">General Bots Standard</p><h1>${text('journal', 'Journal')}</h1><p class="journal-deck">${text('journal_lead',journalLead)}</p></div>
  <img alt="" src="/img/standard/knowledge.webp" width="1120" height="630"></header>
  <div class="st-container"><ol role="list" class="journal-index">${cards.join('\n')}</ol><a class="st-link" href="/feed.xml">RSS</a></div>`;
fs.writeFileSync(path.join(root, 'blog/index.html'), layout('/blog/', journalName, journalLead, 'journal_meta', 'journal_lead',
  { '@context': 'https://schema.org', '@type': 'Blog', name: journalName, url: base+'/blog/', publisher: author,
    image: base + '/img/standard/knowledge.webp' }, hub, false));

const latestUpdate = entries.map(entry => entry.updated || defaultEdition).sort().at(-1);
const feed = entries.map(entry => {
  const { title, subtitle } = copy(entry);
  const address = base + route(entry);
  return `    <item><title>${esc(title)}</title><link>${address}</link><guid>${address}</guid><pubDate>${new Date(entry.date).toUTCString()}</pubDate><description>${esc(subtitle)}</description></item>`;
});
fs.writeFileSync(path.join(root, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
    <title>${journalName}</title><link>${base}/blog/</link><description>${journalLead}</description><language>en</language>
    <lastBuildDate>${new Date(latestUpdate).toUTCString()}</lastBuildDate><atom:link href="${base}/feed.xml" rel="self" type="application/rss+xml"/>
${feed.join('\n')}
</channel></rss>
`);
