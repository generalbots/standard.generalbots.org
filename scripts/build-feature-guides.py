#!/usr/bin/env python3
"""Build the Features index and examples. Follow with build-localized-pages.py."""
from html import escape

from guide_layout import app_cover, cover, diagram, label, layout, link, write_page

SOURCE = 'https://github.com/generalbots/generalbots/blob/main/'
BOOK = 'https://github.com/generalbots/botbook/blob/main/src/'
BASIC = BOOK + '04-basic-scripting/'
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
    'advanced-rag': (None, SOURCE + 'botserver/src/core/bot/kb_context/rag_modes/reciprocal_rank_fusion.rs',
                     'search rank merge', 'B = 1/61 + 1/61',
                     ('ai-search', 'training', 'llm-tools'), 'gridAdvRag'),
    'content-generation': ('paper', BASIC + 'keyword-write.md', 'chat edit verify',
                           'WRITE "drafts/update.txt", draft',
                           ('broadcast', 'web-automation', 'talk-to-data'), 'gridCont'),
    'broadcast': ('mail', SOURCE + 'bottemplates/bots/communications/broadcast.gbai/broadcast.gbdialog/broadcast.bas',
                  'table filter send', 'name,mobile,status\nLee,+12025550101,active\nSam,+12025550102,paused',
                  ('content-generation', 'talk-to-data', 'bot-factory'), 'gridBroad'),
    'llm-tools': ('products', SOURCE + 'bottemplates/bots/ai/llm-tools.gbai/llm-tools.gbdialog/get-price.bas',
                  'chat tool table', 'USE TOOL "get-price"',
                  ('ai-search', 'talk-to-data', 'create-apis-in-word'), 'gridL'),
    'bot-factory': ('chat', BOOK + '02-architecture-packages/templates.md',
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
               link(source, 'features.reference', 'st-button st-button-outline'))
    content = f'''<section class="st-container workbench feature-example" id="example" aria-labelledby="question">
        <div>
          {label('features.flow', 'h2', ' class="st-kicker"')}
          {diagram(base, symbols, 'feature-flow')}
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


def model_guide():
    base = 'general-bots.llm.'
    headers = ''.join(label(base + k, 'th', ' scope="col"') for k in ('profile', 'input', 'output'))
    content = f'''<section class="st-container workbench feature-example" id="example" aria-labelledby="question">
        <div>
          {label('features.flow', 'h2', ' class="st-kicker"')}
          {diagram(base, 'reply review route', 'channel-flow')}
        </div>
        <div class="lesson">
          {label(base + 'question', 'h2', ' id="question"')}
          {label(base + 'context', 'p')}
          <table>
            {label(base + 'caption', 'caption')}
            <thead><tr>{headers}</tr></thead>
            <tbody>
              <tr><th scope="row">A</th><td>1</td><td>4</td></tr>
              <tr><th scope="row">B</th><td>2</td><td>1</td></tr>
            </tbody>
          </table>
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
    rust = SOURCE + 'botserver/crates/botllm/src/'
    buttons = (link('#example', 'features.example', 'st-button st-button-primary') +
               link(rust + 'router.rs', 'features.reference', 'st-button st-button-outline'))
    related = [link('/integrations/channels/whatsapp/', 'channels.whatsapp.title'),
               link('/features/llm-tools/', 'features.llm-tools.title'),
               link(rust + 'observability/from_config.rs', 'standard.source')]
    return layout(base=base, route='/general-bots/llm/', photo=app_cover('sheet'), content=content,
                  buttons=buttons, posts=('what-is-llm', 'llm-myths-2025', 'llm-boom-is-over'), related=related,
                  styles='\n  <link rel="stylesheet" href="/css/feature-guides.css">', extra_class=' feature-guide')


if __name__ == '__main__':
    write_page('/general-bots/llm/', model_guide())
    write_page(INDEX, directory())
    for name in EXAMPLES:
        write_page(route(name), example(name))
