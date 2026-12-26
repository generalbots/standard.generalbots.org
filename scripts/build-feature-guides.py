#!/usr/bin/env python3
"""Build the Features index and examples. Follow with build-localized-pages.py."""
from html import escape

from guide_layout import app_cover, cover, label, layout, link, write_page

SOURCE = 'https://github.com/generalbots/generalbots/blob/main/'
BASIC = 'botbook/src/04-basic-scripting/'
INDEX = '/features/'
GROUPS = {
    'core': ('ai-search', 'talk-to-data', 'advanced-rag'),
    'business': ('content-generation', 'broadcast', 'llm-tools'),
    'enterprise': ('bot-factory', 'training', 'create-apis-in-word', 'web-automation'),
}
# Cover from the app directory (None for original photos), implementation reference,
# diagram symbols, example, related features, old fragment for existing links.
EXAMPLES = {
    'ai-search': (None, BASIC + 'templates/ai-search.md', 'files search verify',
                  'USE KB "sheetlib"', ('training', 'advanced-rag', 'talk-to-data'), 'gridSearch'),
    'talk-to-data': (None, BASIC + 'templates/talk-to-data.md', 'chat table bars',
                     'SELECT COUNT(DISTINCT order_id)\nFROM order_lines\nWHERE store_id = 7',
                     ('ai-search', 'llm-tools', 'broadcast'), 'gridData'),
    'advanced-rag': (None, 'botserver/src/core/bot/kb_context/rag_modes/reciprocal_rank_fusion.rs',
                     'search rank merge', 'B = 1/61 + 1/61',
                     ('ai-search', 'training', 'llm-tools'), 'gridAdvRag'),
    'content-generation': ('paper', BASIC + 'keyword-write.md', 'chat edit verify',
                           'WRITE "drafts/update.txt", draft',
                           ('broadcast', 'web-automation', 'talk-to-data'), 'gridCont'),
    'broadcast': ('mail', 'bottemplates/bots/communications/broadcast.gbai/broadcast.gbdialog/broadcast.bas',
                  'table filter send', 'name,mobile,status\nLee,+12025550101,active\nSam,+12025550102,paused',
                  ('content-generation', 'talk-to-data', 'bot-factory'), 'gridBroad'),
    'llm-tools': ('products', 'bottemplates/bots/ai/llm-tools.gbai/llm-tools.gbdialog/get-price.bas',
                  'chat tool table', 'USE TOOL "get-price"',
                  ('ai-search', 'talk-to-data', 'create-apis-in-word'), 'gridL'),
    'bot-factory': ('chat', 'botbook/src/02-architecture-packages/templates.md',
                    'files tool verify', 'ai-search.gbai/\n  ai-search.gbdialog/\n  ai-search.gbkb/',
                    ('llm-tools', 'broadcast', 'create-apis-in-word'), 'gridFact'),
    'training': ('drive', BASIC + 'keyword-use-kb.md', 'files edit search',
                 'USE KB "product-docs"', ('ai-search', 'llm-tools', 'talk-to-data'), 'gridTrain'),
    'create-apis-in-word': ('integrations', BASIC + 'keyword-webhook.md', 'send tool verify',
                            'WEBHOOK "incoming-order"\norder = body',
                            ('llm-tools', 'web-automation', 'broadcast'), 'gridAPI'),
    'web-automation': ('automations', BASIC + 'keyword-use-website.md', 'web files search',
                       'USE WEBSITE "https://example.com/docs" REFRESH "1d"',
                       ('training', 'talk-to-data', 'broadcast'), 'gridWeb'),
}
INTRO = 'general-bots-ai-templates'
LIMITS = 'illusion-of-intelligence'
LLM = 'what-is-llm'
BOTS = 'beyond-chatbots'
BASIC_POST = 'basic-for-everyone'
TOOLS = 'basic-llm-tools'
POSTS = {
    'home': (BOTS, INTRO, LLM),
    'ai-search': (LIMITS, INTRO, LLM),
    'advanced-rag': (LIMITS, INTRO, LLM),
    'talk-to-data': ('digital-twins', LIMITS, INTRO),
    'bot-factory': (BOTS, 'cost-effective-bot-orchestration', INTRO),
    'broadcast': ('rcs-vs-whatsapp', 'no-forms', BOTS),
    'content-generation': ('llm-myths-2025', LIMITS, LLM),
    'create-apis-in-word': (BASIC_POST, TOOLS, 'no-forms'),
    'llm-tools': (TOOLS, LLM, 'mcp-is-the-new-api'),
    'training': (BASIC_POST, 'sdg-ai', INTRO),
    'web-automation': (BASIC_POST, BOTS, 'cost-effective-bot-orchestration'),
}


def route(slug):
    return INDEX + slug + '/'


def key(slug):
    return 'features.' + slug + '.'


def diagram(slug, symbols):
    # SVGs carry no embedded labels. Each step remains readable as localized HTML.
    steps = []
    for i, symbol in enumerate(symbols.split(), 1):
        steps.append(f'''<li>
            <svg aria-hidden="true" viewBox="0 0 72 56" width="72" height="56">
              <use href="/img/standard/feature-flow.svg#{symbol}"></use>
            </svg>
            {label(key(slug) + f'step{i}')}
          </li>''')
    return '<ol class="feature-flow">' + '\n          '.join(steps) + '</ol>'


def scores():
    headings = ''.join(label('features.' + k, 'th', ' scope="col"')
                       for k in ('passage', 'vector', 'keyword'))
    return f'''<table>
            {label('features.scores', 'caption')}
            <thead><tr>{headings}</tr></thead>
            <tbody>
              <tr><th scope="row">A</th><td>1/60</td><td>0</td></tr>
              <tr class="match"><th scope="row">B</th><td>1/61</td><td>1/61</td></tr>
              <tr><th scope="row">C</th><td>0</td><td>1/60</td></tr>
            </tbody>
          </table>'''


def example(slug):
    app, source, symbols, snippet, related, fragment = EXAMPLES[slug]
    base = key(slug)
    photo = app_cover(app) if app else cover('feature-' + slug, base + 'alt')
    buttons = (link('#example', 'features.example', 'st-button st-button-primary') +
               link(SOURCE + source, 'features.reference', 'st-button st-button-outline'))
    content = f'''<section class="st-container workbench feature-example" id="example" aria-labelledby="question">
        <div>
          {label('features.flow', 'h2', ' class="st-kicker"')}
          {diagram(slug, symbols)}
        </div>
        <div class="lesson" id="{fragment}">
          {label(base + 'question', 'h2', ' id="question"')}
          {label(base + 'context', 'p')}
          {scores() if slug == 'advanced-rag' else ''}
          <pre dir="ltr"><code>{escape(snippet)}</code></pre>
          <details>
            <summary>{label('features.check')}</summary>
            {label(base + 'answer', 'p')}
          </details>
          <div class="st-source-links">
            {link('/hosting/', 'standard.partner_cta')}
            {link('/contact/#demo', 'standard.book')}
          </div>
        </div>
      </section>'''
    links = [link(route(s), key(s) + 'label') for s in related]
    return page(slug, route(slug), photo, buttons, content, links)


def directory():
    sections = []
    for group, slugs in GROUPS.items():
        entries = []
        for slug in slugs:
            base = key(slug)
            # The linked heading names the destination, so the thumbnail is decorative.
            preview = ''
            if group == 'core':
                preview = (f'<img src="/img/standard/thumbs/feature-{slug}.webp" alt="" '
                           'width="448" height="252" loading="lazy" decoding="async">')
            entries.append(f'''<a class="topic" href="{route(slug)}">
              {preview}
              {label(base + 'label', 'h3')}
              {label(base + 'intro', 'p')}
              <span aria-hidden="true">→</span>
            </a>''')
        heading = label('features.' + group, 'h2', f' id="tab-{group if group != "core" else "personal"}"')
        sections.append(f'''<section class="st-container feature-group" id="{group}">
          {heading}
          <div class="topics">{''.join(entries)}</div>
        </section>''')
    buttons = (link('#core', 'features.browse', 'st-button st-button-primary') +
               link('/apps/', 'standard.all_apps', 'st-button st-button-outline'))
    links = [link('/use-cases/', 'standard.nav_workflows'), link('/technical/', 'standard.docs'),
             link('https://features.generalbots.org/', 'standard.compare'), link('/contact/', 'nav.contact')]
    return page('home', INDEX, app_cover('meet'), buttons, '\n'.join(sections), links)


def page(slug, url, photo, buttons, content, related):
    return layout(base=key(slug), route=url, photo=photo, content=content, buttons=buttons,
                  posts=POSTS[slug], related=related, collection=url == INDEX, series='nav.features',
                  index=INDEX, styles='\n  <link rel="stylesheet" href="/css/feature-guides.css">',
                  extra_class=' feature-guide', og_type='website' if url == INDEX else 'article')


if __name__ == '__main__':
    write_page(INDEX, directory())
    for name in EXAMPLES:
        write_page(route(name), example(name))
