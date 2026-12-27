"""Page structure shared by the learning, feature and channel guides."""
from html import escape
import json
from pathlib import Path

from lxml import html

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://standard.generalbots.org'
TEXT = json.loads((ROOT / 'lang/en.json').read_text())


def key_text(key):
    """Read an English catalog string added after this module was imported."""
    if key in TEXT:
        return TEXT[key]
    return json.loads((ROOT / 'lang/en.json').read_text())[key]


def label(key, tag='span', attrs=''):
    return f'<{tag}{attrs} data-i18n="{key}">{escape(key_text(key))}</{tag}>'


def link(url, key, style='st-link'):
    arrow = '↓' if url.startswith('#') else '→'
    angle = ' class="st-diag"' if url.startswith('https:') else ''
    return f'<a class="{style}" href="{url}">{label(key)} <span{angle} aria-hidden="true">{arrow}</span></a>'


def app_cover(app):
    """Reuse the app guide's image, available sizes and localized alternative text."""
    photo = html.parse(str(ROOT / app / 'index.html')).xpath('//img[@class="app-editorial-photo"]')[0]
    return (photo.get('src'), photo.get('srcset'), photo.get('width'), photo.get('height'),
            f'apppages.{app}.photo_alt')


def cover(stem, key):
    img = f'/img/standard/{stem}.webp'
    return img, f'/img/standard/thumbs/{stem}.webp 448w, {img} 944w', 944, 531, key


def photo_directory(heading, guides):
    """Use decorative thumbnails with localized headings and descriptions as link text."""
    entries = []
    for href, image, base in guides:
        entries.append(f'''<a class="topic" href="{href}">
            <img src="/img/standard/thumbs/{image}.webp" width="448" height="252"
                 loading="lazy" decoding="async" alt="">
            {label(base + 'title', 'h3')}
            {label(base + 'intro', 'p')}
            <span aria-hidden="true">→</span>
          </a>''')
    return f'''<section class="st-container feature-group" id="examples">
        {label(heading, 'h2')}
        <div class="topics">{''.join(entries)}</div>
      </section>'''


def diagram(base, symbols, sprite, cls='feature-flow'):
    # SVGs carry no embedded labels. Each step remains readable as localized HTML.
    steps = []
    for i, symbol in enumerate(symbols.split(), 1):
        steps.append(f'''<li>
            <svg aria-hidden="true" viewBox="0 0 72 56" width="72" height="56">
              <use href="/img/standard/{sprite}.svg#{symbol}"></use>
            </svg>
            {label(base + f'step{str(i) if isinstance(i, str) else i}')}
          </li>''')
    return f'<ol class="{cls}">' + '\n          '.join(steps) + '</ol>'


# --- Long-form guide components -------------------------------------------------

def breadcrumb(items, label_key='standard.case_breadcrumb'):
    """Visible breadcrumb nav. items: [(i18n key, href or None), ...]."""
    parts = []
    for index, (key, href) in enumerate(items):
        if href:
            parts.append(label(key, 'a', f' href="{href}"'))
        else:
            parts.append(label(key, 'span', ' aria-current="page"'))
        if index < len(items) - 1:
            parts.append('<span aria-hidden="true">/</span>')
    return (f'<nav class="st-breadcrumb guide-breadcrumb" aria-label="Breadcrumb" '
            f'data-i18n-attr="aria-label:{label_key}">' + '\n          '.join(parts) + '</nav>')


def breadcrumb_schema(items, route, items_text=None):
    item_list = []
    for index, (key, href, text) in enumerate(items_text or [(k, h, key_text(k)) for k, h in items], 1):
        item_list.append({
            '@type': 'ListItem', 'position': index, 'name': text,
            'item': SITE + (href if href else route),
        })
    return {
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        'itemListElement': item_list,
    }


def glance_html(items):
    """items: [(label key, value key), ...]."""
    cells = ''.join(
        f'<div><dt>{label(label_key, "span")}</dt><dd>{label(value_key, "span")}</dd></div>'
        for label_key, value_key in items)
    return f'<dl class="guide-glance">{cells}</dl>'


def matrix_html(caption_key, column_keys, rows, cls='guide-table'):
    """Responsive data table with localized caption/header/body cells."""
    heads = ''.join(label(key, 'th', ' scope="col"') for key in column_keys)
    body = []
    for row in rows:
        cells = []
        for index, cell in enumerate(row):
            spec = cell if isinstance(cell, tuple) else (cell, '')
            key, chip = spec
            if index == 0:
                cells.append(label(key, 'th', f' scope="row"{chip}'))
            elif chip:
                cells.append(f'<td><span class="guide-chip">{label(key)}</span></td>')
            else:
                cells.append(label(key, 'td'))
        body.append('<tr>' + ''.join(cells) + '</tr>')
    return (f'<div class="guide-table-wrap"><table class="{cls}">'
            f'{label(caption_key, "caption")}'
            f'<thead><tr>{heads}</tr></thead>'
            f'<tbody>{"".join(body)}</tbody></table></div>')


def flow_html(steps, cls='guide-flow', start=1):
    """Ordered localized flow/list; steps is a list of i18n keys."""
    items = ''.join(f'<li>{label(key)}</li>' for key in steps)
    return f'<ol class="{cls}" start="{start}">{items}</ol>'


def cards_html(items, cls='guide-cards'):
    """items: [(heading_key, body_key, href, link_key), ...]."""
    out = []
    for heading, body, href, link_key in items:
        action = link(href, link_key, 'st-link') if link_key else ''
        out.append(f'''<article class="guide-card">
          {label(heading, 'h3')}
          {label(body, 'p')}
          {action}
        </article>''')
    return f'<div class="{cls}">' + '\n'.join(out) + '</div>'


def guide_section(section_id, heading_key, body_keys=(), inner='', kicker_key=None, cls='guide-section'):
    kicker = label(kicker_key, 'p', ' class="st-kicker"') if kicker_key else ''
    bodies = ''.join(label(key, 'p') for key in ([body_keys] if isinstance(body_keys, str) else body_keys))
    return f'''<section class="st-container {cls}" id="{section_id}" aria-labelledby="{section_id}-title">
        {kicker}
        {label(heading_key, 'h2', f' id="{section_id}-title"')}
        {bodies}
        {inner}
      </section>'''


def faq_html(pairs, heading_key='guide.common.faq_title'):
    items = []
    for q_key, a_key in pairs:
        items.append(f'''<details>
            <summary>{label(q_key)}</summary>
            <p>{label(a_key)}</p>
          </details>''')
    return f'''<section class="st-container guide-section guide-faq" id="faq" aria-labelledby="faq-title">
        {label(heading_key, 'h2', ' id="faq-title"')}
        <div data-faq-list>{''.join(items)}</div>
      </section>'''


def faq_schema(pairs):
    return {
        '@context': 'https://schema.org', '@type': 'FAQPage',
        'mainEntity': [
            {'@type': 'Question', 'name': key_text(q),
             'acceptedAnswer': {'@type': 'Answer', 'text': key_text(a)}}
            for q, a in pairs
        ],
    }


def schema_script(obj):
    return ('<script type="application/ld+json">' +
            json.dumps(obj, ensure_ascii=False).replace('<', '\\u003c') +
            '</script>')


def simple_steps(steps, cls='guide-steps'):
    """steps: [(heading_key, body_key), ...] rendered as accessible ordered steps."""
    items = ''.join(
        f'<li>{label(h, "h3")}{label(b, "p")}</li>'
        for h, b in steps)
    return f'<ol class="{cls}">{items}</ol>'


def layout(*, base, route, photo, content, buttons, posts, related, collection=False, script='',
           series='guide.series', index='/resources/', styles='', extra_class='', og_type='article',
           breadcrumbs=None, extra_schema=None, hero_badges=''):
    url = SITE + route
    title, intro = key_text(base + 'meta'), key_text(base + 'intro')
    img, srcset, width, height, alt_key = photo
    alt = key_text(alt_key)
    schema = {
        '@context': 'https://schema.org', '@type': 'CollectionPage' if collection else 'TechArticle',
        'url': url, 'headline': key_text(base + 'title'), 'name': title, 'inLanguage': 'en', 'description': intro,
        'image': SITE + img, 'author': {'@type': 'Organization', 'name': 'General Bots'},
    }
    schemas = [schema] + list(extra_schema or [])
    schema_html = '\n  '.join(schema_script(item) for item in schemas)
    breadcrumb_html = ''
    if breadcrumbs:
        # breadcrumbs is a pre-rendered HTML string or a list of (key, href) pairs.
        if isinstance(breadcrumbs, str):
            breadcrumb_html = '\n        ' + breadcrumbs
        else:
            breadcrumb_html = '\n        ' + breadcrumb(breadcrumbs)
    reading = '\n        '.join(link('/blog/' + post + '/', 'standard.article_' + post.replace('-', '_') + '_title')
                               for post in posts)
    other = '\n        '.join(related)
    return f'''<!DOCTYPE html>
<html lang="en" data-theme="system">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  {label(base + 'meta', 'title')}
  <meta name="description" content="{escape(intro)}" data-i18n="{base}intro">
  <link rel="canonical" href="{url}">
  <meta property="og:type" content="{og_type}">
  <meta property="og:title" content="{escape(title)}" data-i18n="{base}meta">
  <meta property="og:description" content="{escape(intro)}" data-i18n="{base}intro">
  <meta property="og:url" content="{url}">
  <meta property="og:locale" content="en_US">
  <meta property="og:image" content="{SITE}{img}">
  <meta property="og:image:alt" content="{escape(alt)}" data-i18n="{alt_key}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.ico">
  <link rel="stylesheet" href="/css/site.min.css?v=12">
  <link rel="stylesheet" href="/css/design-system.css?v=11">
  <link rel="stylesheet" href="/css/standard.css">
  <link rel="stylesheet" href="/css/workshop.css">
  <link rel="stylesheet" href="/css/guide-pages.css?v=1">{styles}
  <script src="/js/standard-theme.js"></script>
  {schema_html}
</head>
<body class="standard-page workshop{extra_class}">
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
      <div class="st-container">
        {breadcrumb_html}
        <div class="st-case-hero-grid st-technical-hero">
          <div>
            {label(series, 'a', f' class="st-kicker" href="{index}"')}
            {label(base + 'title', 'h1', ' id="guide-title"')}
            {hero_badges}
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
      </div>
    </section>
    {content}
    <div class="st-container study-links">
      <section aria-labelledby="guides">
        {label(series, 'h2', ' id="guides" class="st-kicker"')}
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
  <script defer src="/js/site.min.js?v=14"></script>
  {script}
</body>
</html>'''


def write_page(route, content):
    page = ROOT / route[1:] / 'index.html'
    page.parent.mkdir(parents=True, exist_ok=True)
    page.write_text('\n'.join(line.rstrip() for line in content.splitlines() if line.strip()) + '\n')
