"""Page structure shared by the learning, feature and channel guides."""
from html import escape
import json
from pathlib import Path

from lxml import html

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://standard.generalbots.org'
TEXT = json.loads((ROOT / 'lang/en.json').read_text())


def label(key, tag='span', attrs=''):
    return f'<{tag}{attrs} data-i18n="{key}">{escape(TEXT[key])}</{tag}>'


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


def diagram(base, symbols, sprite):
    # SVGs carry no embedded labels. Each step remains readable as localized HTML.
    steps = []
    for i, symbol in enumerate(symbols.split(), 1):
        steps.append(f'''<li>
            <svg aria-hidden="true" viewBox="0 0 72 56" width="72" height="56">
              <use href="/img/standard/{sprite}.svg#{symbol}"></use>
            </svg>
            {label(base + f'step{i}')}
          </li>''')
    return '<ol class="feature-flow">' + '\n          '.join(steps) + '</ol>'


def layout(*, base, route, photo, content, buttons, posts, related, collection=False, script='',
           series='guide.series', index='/resources/', styles='', extra_class='', og_type='article'):
    url = SITE + route
    title, intro = TEXT[base + 'meta'], TEXT[base + 'intro']
    img, srcset, width, height, alt_key = photo
    alt = TEXT[alt_key]
    schema = {
        '@context': 'https://schema.org', '@type': 'CollectionPage' if collection else 'TechArticle',
        'url': url, 'headline': TEXT[base + 'title'], 'name': title, 'inLanguage': 'en', 'description': intro,
        'image': SITE + img, 'author': {'@type': 'Organization', 'name': 'General Bots'},
    }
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
  <link rel="stylesheet" href="/css/workshop.css">{styles}
  <script src="/js/standard-theme.js"></script>
  <script type="application/ld+json">{json.dumps(schema, ensure_ascii=False)}</script>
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
      <div class="st-container st-case-hero-grid st-technical-hero">
        <div>
          {label(series, 'a', f' class="st-kicker" href="{index}"')}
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
