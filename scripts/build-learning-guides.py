#!/usr/bin/env python3
"""Generate English Resources guides. Follow with build-localized-pages.py."""
from hashlib import sha256
from html import escape
import json
from pathlib import Path

from lxml import html

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://standard.generalbots.org'
TEXT = json.loads((ROOT / 'lang/en.json').read_text())
EXAMPLE = '/js/workshop.js'
VERSION = sha256((ROOT / EXAMPLE[1:]).read_bytes()).hexdigest()[:12]
BOOK = 'https://github.com/generalbots/generalbots/blob/main/botbook/src/'
GUIDES = {
    'first': ('considering/onboard-support', 'launch', BOOK + '01-getting-started/installation.md',
              ['basic-for-everyone', 'basic-llm-tools', 'general-bots-ai-templates']),
    'basic': ('community/basic-course', 'basic', BOOK + '04-basic-scripting/keyword-talk.md',
              ['basic-for-everyone', 'basic-llm-tools', 'sdg-ai']),
    'science': ('already-using/data-science', 'analysis', 'https://features.generalbots.org/apps/sheet.html',
                ['digital-twins', 'illusion-of-intelligence', 'what-is-llm']),
}


# The hubs route readers to lessons. Each short guide connects three specific
# decisions to the corresponding application, technical reference or use case.
HUBS = {
    'considering': ('meet', ['first', 'ai-powered-org', 'case-studies', 'customers'],
                    ['carl-vs-wilson', 'cost-effective-bot-orchestration', 'llm-myths-2025']),
    'already-using': ('drive', ['science', 'essential-resources'],
                      ['beyond-chatbots', 'mcp-is-the-new-api', 'cost-effective-bot-orchestration']),
    'community': ('chat', ['basic', 'become-a-partner'],
                  ['why-pragmatismo-selected-open-source', 'sdg-ai', 'basic-for-everyone']),
}
TOPICS = {
    'customers': ('crm', ['handoff', 'products', 'approvals'],
                  ['carl-vs-wilson', 'escape-from-bigtech', 'why-pragmatismo-selected-open-source']),
    'ai-powered-org': ('approvals', ['tickets', 'drive', 'science'],
                       ['beyond-chatbots', 'digital-twins', 'cost-effective-bot-orchestration']),
    'case-studies': ('handoff', ['whatsapp', 'knowledge', 'integrations'],
                     ['general-bots-ai-templates', 'beyond-chatbots', 'cost-effective-bot-orchestration']),
    'essential-resources': ('integrations', ['manual', 'technical', 'issues'],
                            ['basic-for-everyone', 'basic-llm-tools', 'mcp-is-the-new-api']),
    'become-a-partner': ('automations', ['cases', 'hosting', 'integrations'],
                         ['why-pragmatismo-selected-open-source', 'beyond-chatbots', 'cost-effective-bot-orchestration']),
}
REFERENCES = {
    'whatsapp': ('/use-cases/whatsapp-business-assistant/', 'standard.case_whatsapp_business_assistant_title'),
    'knowledge': ('/use-cases/knowledge-assistant/', 'standard.case_knowledge_assistant_title'),
    'technical': ('/technical/', 'standard.docs'),
    'hosting': ('/hosting/', 'standard.partner_cta'),
    'manual': ('https://github.com/generalbots/generalbots/tree/main/botbook/src', 'resources.core_documentation'),
    'issues': ('https://github.com/generalbots/generalbots/issues', 'standard.issue_tracker'),
    'cases': ('/use-cases/', 'standard.nav_workflows'),
}


def path(name):
    if name in GUIDES:
        return '/resources/' + GUIDES[name][0] + '/'
    if name in HUBS:
        return '/resources/' + name + '/'
    parent = next(k for k, (_, children, _) in HUBS.items() if name in children)
    return path(parent) + name + '/'


def reference(name):
    if name in REFERENCES:
        return link(*REFERENCES[name])
    if name in GUIDES or name in TOPICS or name in HUBS:
        field = 'label' if name in GUIDES else 'title'
        return link(path(name), f'guide.{name}.{field}')
    return link('/' + name + '/', 'apps.' + name + '.hero_title')


def label(key, tag='span', attrs=''):
    return f'<{tag}{attrs} data-i18n="{key}">{escape(TEXT[key])}</{tag}>'


def link(url, key, style='st-link'):
    arrow = '↓' if url.startswith('#') else '→'
    angle = ' class="st-diag"' if url.startswith('https:') else ''
    return f'<a class="{style}" href="{url}">{label(key)} <span{angle} aria-hidden="true">{arrow}</span></a>'


def seat_map():
    # The two rows show group A. Labels and numbers remain readable without the graphics.
    seats = []
    for i in range(12):
        row, col = divmod(i, 6)
        state = 'booked' if i < 8 else 'free'
        seats.append(f'<use x="{col * 50}" y="{row * 50}" width="46" height="46" '
                     f'href="/img/standard/workshop.svg#{state}"></use>')
    return '<svg class="seat-map" viewBox="0 0 296 96" aria-hidden="true">' + ''.join(seats) + '</svg>'


def answer(name):
    if name == 'basic':
        return (label('guide.basic.open', attrs=' data-open') +
                label('guide.basic.full', attrs=' data-full hidden'))
    if name == 'science':
        return '<span data-rate>75%</span>'
    return '12 − <span data-workshop-booked>8</span> = <span data-left>4</span>'


def sample(name, step):
    if name == 'first':
        code = ('./PROD-DEPENDENCIES.sh --check' if step == 1 else
                './botserver list\ncurl -fsS http://localhost:8080/health')
        return f'<pre><code>{code}</code></pre>'
    if step == 2:
        return ''
    if name == 'basic':
        return f'''<pre><code>capacity = 12
booked = <span data-workshop-booked>8</span>
<b>IF</b> booked &gt;= capacity <b>THEN</b>
    <b>TALK</b> "{label('guide.basic.full')}"
<b>ELSE</b>
    <b>TALK</b> "{label('guide.basic.open')}"
<b>END IF</b></code></pre>'''
    return f'''<table aria-labelledby="step-1">
              <thead><tr>{label('guide.science.group', 'th')}{label('guide.science.bookings', 'th')}{label('guide.science.capacity', 'th')}</tr></thead>
              <tbody><tr><th scope="row">A</th><td data-workshop-booked>8</td><td>12</td></tr>
                <tr><th scope="row">B</th><td>4</td><td>4</td></tr></tbody>
            </table>
            <pre><code>=SUM(B2:B3)/SUM(C2:C3)</code></pre>'''


def workshop(name, source):
    base = 'guide.' + name + '.'
    result_key = 'guide.science.rate' if name == 'science' else 'guide.check'
    more = link('/hosting/', 'standard.partner_cta') if name == 'first' else ''
    steps = []
    for i in (1, 2):
        steps.append(f'''<section aria-labelledby="step-{i}">
          {label(base + 'step' + str(i), 'h3', f' id="step-{i}"')}
          {label(base + 'explain' + str(i), 'p')}
          {sample(name, i)}
        </section>''')
    options = ''.join(f'<label><input type="radio" name="seats" value="{n}"{" checked" if n == 8 else ""}>'
                      f'<span>{n}</span></label>' for n in (8, 11, 12))
    return f'''    <section id="exercise" class="st-container" aria-labelledby="question" data-guide="{name}">
      <div class="st-section-head">
        {label(base + 'question', 'h2', ' id="question"')}
        {label(base + 'action', 'p')}
      </div>
      <div class="workbench">
        <div class="seat-panel">
          <fieldset hidden>
            {label('guide.booked', 'legend')}
            <div class="counts">{options}</div>
          </fieldset>
          {seat_map()}
          <div role="status" aria-atomic="true">
            <div>{label('guide.booked')} <b data-workshop-booked>8</b></div>
            <div>{label('guide.free')} <b data-left>4</b></div>
            <div class="result">{label(result_key)} <strong>{answer(name)}</strong></div>
          </div>
          {label('guide.lab', 'small')}
        </div>
        <div class="lesson">
          {steps[0]}
          {steps[1]}
          <div class="st-source-links">
            {link(source, base + 'source')}
            {more}
            {link('/contact/', 'nav.contact')}
          </div>
        </div>
      </div>
    </section>'''


def overview(name, children):
    blocks = []
    for i, child in enumerate(children, 1):
        if name in HUBS:
            heading = f'guide.{child}.title'
            text = f'guide.{child}.intro'
        else:
            heading = f'guide.{name}.h{i}'
            text = f'guide.{name}.p{i}'
        action = '' if name in HUBS else reference(child)
        content = f'''<span class="number" aria-hidden="true">{i:02}</span>
          {label(heading, 'h2')}
          {label(text, 'p')}
          {action}'''
        if name in HUBS:
            blocks.append(f'<a class="topic" href="{path(child)}">{content}<span aria-hidden="true">→</span></a>')
        else:
            blocks.append(f'<section class="topic">{content}</section>')
    return '<div class="st-container topics">' + '\n        '.join(blocks) + '</div>'


def render(name):
    base = 'guide.' + name + '.'
    url = SITE + path(name)
    title, intro = TEXT[base + 'meta'], TEXT[base + 'intro']
    script = ''
    if name in GUIDES:
        _, photo, source, posts = GUIDES[name]
        img = '/img/standard/guide-' + photo + '.webp'
        srcset = f'/img/standard/thumbs/guide-{photo}.webp 448w, {img} 944w'
        width, height = 944, 531
        alt_key = base + 'alt'
        buttons = (link('#exercise', 'guide.exercise', 'st-button st-button-primary') + '\n            ' +
                   link(source, base + 'source', 'st-button st-button-outline'))
        content = workshop(name, source)
        script = f'<script defer src="{EXAMPLE}?v={VERSION}"></script>'
        related = [g for g in GUIDES if g != name]
    else:
        app, children, posts = (HUBS if name in HUBS else TOPICS)[name]
        # Share the matching app's image, its responsive sizes and its alt text.
        cover = html.parse(str(ROOT / app / 'index.html')).xpath('//img[@class="app-editorial-photo"]')[0]
        img, srcset = cover.get('src'), cover.get('srcset')
        width, height = cover.get('width'), cover.get('height')
        alt_key = f'apppages.{app}.photo_alt'
        buttons = (link(path('first'), 'guide.first.label', 'st-button st-button-primary') + '\n            ' +
                   link('/contact/', 'nav.contact', 'st-button st-button-outline'))
        content = overview(name, children)
        related = [g for g in HUBS if g != name]
    alt = TEXT[alt_key]
    schema = {
        '@context': 'https://schema.org', '@type': 'CollectionPage' if name in HUBS else 'TechArticle',
        'url': url, 'headline': TEXT[base + 'title'], 'name': title, 'inLanguage': 'en', 'description': intro,
        'image': SITE + img, 'author': {'@type': 'Organization', 'name': 'General Bots'},
    }
    reading = '\n        '.join(link('/blog/' + post + '/', 'standard.article_' + post.replace('-', '_') + '_title')
                               for post in posts)
    other = '\n        '.join(reference(g) for g in related)
    return f'''<!DOCTYPE html>
<html lang="en" data-theme="system">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  {label(base + 'meta', 'title')}
  <meta name="description" content="{escape(intro)}" data-i18n="{base}intro">
  <link rel="canonical" href="{url}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="{escape(title)}" data-i18n="{base}meta">
  <meta property="og:description" content="{escape(intro)}" data-i18n="{base}intro">
  <meta property="og:url" content="{url}">
  <meta property="og:locale" content="en_US">
  <meta property="og:image" content="{SITE}{img}">
  <meta property="og:image:alt" content="{escape(alt)}" data-i18n="{alt_key}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.ico">
  <link rel="stylesheet" href="/css/site.min.css?v=11">
  <link rel="stylesheet" href="/css/design-system.css?v=11">
  <link rel="stylesheet" href="/css/standard.css">
  <link rel="stylesheet" href="/css/workshop.css">
  <script src="/js/standard-theme.js"></script>
  <script type="application/ld+json">{json.dumps(schema, ensure_ascii=False)}</script>
</head>
<body class="standard-page workshop">
  {label('common.skip_to_content', 'a', ' class="st-skip" href="#main-content"')}
  <div class="st-header" hx-get="/partials/header.html" hx-swap="innerHTML" hx-trigger="load">
    <nav class="st-header-fallback st-container" aria-label="Menu" data-i18n-attr="aria-label:gb.nav.menu">
      <a href="/">General Bots Standard</a>
      {label('gb.nav.resources', 'a', ' href="/resources/"')}
      {label('nav.apps', 'a', ' href="/apps/"')}
    </nav>
  </div>
  <main id="main-content">
    <section class="st-case-top" aria-labelledby="guide-title">
      <div class="st-container st-case-hero-grid st-technical-hero">
        <div>
          {label('guide.series', 'a', ' class="st-kicker" href="/resources/"')}
          {label(base + 'title', 'h1', ' id="guide-title"')}
          {label(base + 'intro', 'p')}
          <div class="st-actions">
            {buttons}
          </div>
        </div>
        <img class="st-case-photo" src="{img}"
             srcset="{srcset}"
             sizes="(max-width: 900px) 95vw, (max-width: 1200px) 45vw, 528px"
             width="{width}" height="{height}" fetchpriority="high" decoding="async"
             alt="{escape(alt)}" data-i18n-attr="alt:{alt_key}">
      </div>
    </section>
    {content}
    <div class="st-container study-links">
      <section aria-labelledby="guides">
        {label('guide.series', 'h2', ' id="guides" class="st-kicker"')}
        {other}
        {link('/resources/', 'guide.all')}
      </section>
      <section aria-labelledby="reading">
        {label('common.related_reading', 'h2', ' id="reading" class="st-kicker"')}
        {reading}
      </section>
    </div>
  </main>
  <div hx-get="/partials/footer.html" hx-swap="innerHTML" hx-trigger="load"></div>
  <script defer src="/lite/vendor/htmx.min.js"></script>
  <script defer src="/js/site.min.js?v=11"></script>
  {script}
</body>
</html>'''


if __name__ == '__main__':
    for guide in (*GUIDES, *HUBS, *TOPICS):
        page = ROOT / path(guide)[1:] / 'index.html'
        content = render(guide)
        page.write_text('\n'.join(line.rstrip() for line in content.splitlines() if line.strip()) + '\n')
