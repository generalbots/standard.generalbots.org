#!/usr/bin/env python3
"""Build the Features index, long-form feature guides and model guide.
Follow with build-localized-pages.py.
"""
from html import escape

from guide_layout import (app_cover, breadcrumb_schema, cover, diagram, faq_html, faq_schema, flow_html,
                          glance_html, guide_section, label, layout, link, matrix_html, simple_steps,
                          write_page)

SOURCE = 'https://github.com/generalbots/generalbots/blob/main/'
BOOK = 'https://github.com/generalbots/botbook/blob/main/src/'
BASIC = BOOK + '04-basic-scripting/'
INDEX = '/features/'
GROUPS = {
    'core': ('ai-search', 'talk-to-data', 'advanced-rag'),
    'business': ('content-generation', 'broadcast', 'llm-tools'),
    'enterprise': ('bot-factory', 'training', 'create-apis-in-word', 'web-automation'),
}
EXAMPLES = {
    'ai-search': dict(source=BASIC + 'templates/ai-search.md', symbols='files search verify',
                      snippet='USE KB "sheetlib"', related=('training', 'advanced-rag', 'talk-to-data'),
                      fragment='gridSearch', status='guide.common.beta',
                      docs=BASIC + 'templates/ai-search.md'),
    'talk-to-data': dict(source=BASIC + 'templates/talk-to-data.md', symbols='chat table bars',
                         snippet='SELECT COUNT(DISTINCT order_id)\nFROM order_lines\nWHERE store_id = 7',
                         related=('ai-search', 'llm-tools', 'broadcast'), fragment='gridData',
                         status='guide.common.beta', docs=BASIC + 'templates/talk-to-data.md'),
    'advanced-rag': dict(source=SOURCE + 'botserver/src/core/bot/kb_context/rag_modes/reciprocal_rank_fusion.rs',
                         symbols='search rank merge', snippet='B = 1/61 + 1/61',
                         related=('ai-search', 'training', 'llm-tools'), fragment='gridAdvRag',
                         status='guide.common.supported', docs=BOOK + '03-knowledge-ai/hybrid-search.md'),
    'content-generation': dict(source=BASIC + 'keyword-write.md', symbols='chat edit verify',
                               snippet='WRITE "drafts/update.txt", draft',
                               related=('broadcast', 'web-automation', 'talk-to-data'), fragment='gridCont',
                               status='guide.common.beta', docs=BASIC + 'keyword-write.md'),
    'broadcast': dict(source=SOURCE + 'bottemplates/bots/communications/broadcast.gbai/broadcast.gbdialog/broadcast.bas',
                      symbols='table filter send', snippet='name,mobile,status\nLee,+12025550101,active\nSam,+12025550102,paused',
                      related=('content-generation', 'talk-to-data', 'bot-factory'), fragment='gridBroad',
                      status='guide.common.beta', docs=BASIC + 'templates/broadcast.md'),
    'llm-tools': dict(source=SOURCE + 'bottemplates/bots/ai/llm-tools.gbai/llm-tools.gbdialog/get-price.bas',
                      symbols='chat tool table', snippet='USE TOOL "get-price"',
                      related=('ai-search', 'talk-to-data', 'create-apis-in-word'), fragment='gridL',
                      status='guide.common.beta', docs=BOOK + '02-architecture-packages/template-llm-tools.md'),
    'bot-factory': dict(source=BOOK + '02-architecture-packages/templates.md', symbols='files tool verify',
                        snippet='ai-search.gbai/\n  ai-search.gbdialog/\n  ai-search.gbkb/',
                        related=('llm-tools', 'broadcast', 'create-apis-in-word'), fragment='gridFact',
                        status='guide.common.supported', docs=BOOK + '02-architecture-packages/templates.md'),
    'training': dict(source=BASIC + 'keyword-use-kb.md', symbols='files edit search',
                     snippet='USE KB "product-docs"', related=('ai-search', 'llm-tools', 'talk-to-data'),
                     fragment='gridTrain', status='guide.common.beta', docs=BASIC + 'keyword-use-kb.md'),
    'create-apis-in-word': dict(source=BASIC + 'keyword-webhook.md', symbols='send tool verify',
                                snippet='WEBHOOK "incoming-order"\norder = body',
                                related=('llm-tools', 'web-automation', 'broadcast'), fragment='gridAPI',
                                status='guide.common.beta', docs=BASIC + 'keyword-webhook.md'),
    'web-automation': dict(source=BASIC + 'keyword-use-website.md', symbols='web files search',
                           snippet='USE WEBSITE "https://example.com/docs" REFRESH "1d"',
                           related=('training', 'talk-to-data', 'broadcast'), fragment='gridWeb',
                           status='guide.common.beta', docs=BASIC + 'keyword-use-website.md'),
}
HERO = {'training': 'feature-training-update'}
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


def long_sections(base):
    rows = [[(base + f'matrix_r{i}_cap', ''), (base + f'matrix_r{i}_val', '')] for i in range(1, 5)]
    out = [
        guide_section('overview', 'guide.common.at_a_glance', inner=glance_html([
            ('guide.common.status', base + 'status_detail'),
            ('guide.common.best_for', base + 'best_for'),
            ('guide.common.prerequisites', base + 'prereq'),
            ('guide.common.related_app', base + 'related_app'),
        ])),
        guide_section('capabilities', 'guide.common.capabilities', inner=matrix_html(
            base + 'matrix_caption', ['guide.common.col_capability', 'guide.common.col_support'], rows)),
        guide_section('architecture', 'guide.common.architecture', inner=flow_html([base + f'flow{i}' for i in range(1, 5)])),
        guide_section('setup', 'guide.common.setup', inner=simple_steps(
            [(base + f'setup{i}_t', base + f'setup{i}_b') for i in range(1, 5)])),
    ]
    return '\n    '.join(out)


def example_section(slug):
    cfg = EXAMPLES[slug]
    base = key(slug)
    return f'''<section class="st-container workbench feature-example" id="example" aria-labelledby="question">
        <div>
          {label('features.flow', 'h2', ' class="st-kicker"')}
          {diagram(base, cfg['symbols'], 'feature-flow')}
        </div>
        <div class="lesson" id="{cfg['fragment']}">
          {label(base + 'question', 'h2', ' id="question"')}
          {label(base + 'context', 'p')}
          {scores() if slug == 'advanced-rag' else ''}
          <pre dir="ltr"><code>{escape(cfg['snippet'])}</code></pre>
          <details>
            <summary>{label('features.check')}</summary>
            {label(base + 'answer', 'p')}
          </details>
        </div>
      </section>'''


def closing_sections(base, status_detail_extra=None, docs=None):
    pairs = [(base + f'faq{i}_q', base + f'faq{i}_a') for i in range(1, 6)]
    out = [
        guide_section('security', 'guide.common.security', body_keys=[base + 'security']),
        guide_section('operations', 'guide.common.operations', body_keys=[base + 'ops1', base + 'ops2']),
        faq_html(pairs),
        guide_section('next-steps', 'guide.common.next_steps', inner='<div class="guide-inline-links">' + ''.join([
            link(docs, 'guide.common.docs'), link(INDEX, 'nav.features'),
            link('/use-cases/', 'standard.nav_workflows'), link('/contact/#demo', 'standard.book')]) + '</div>'),
    ]
    return '\n    '.join(out), pairs


def page(slug, url, photo, buttons, content, related, breadcrumbs, extra_schema, badges='', og_type=None):
    return layout(base=key(slug), route=url, photo=photo, content=content, buttons=buttons,
                  posts=POSTS[slug], related=related, collection=url == INDEX, series='nav.features',
                  index=INDEX, styles='\n  <link rel="stylesheet" href="/css/feature-guides.css">',
                  extra_class=' feature-guide long-guide', og_type=og_type or ('website' if url == INDEX else 'article'),
                  breadcrumbs=breadcrumbs, extra_schema=extra_schema, hero_badges=badges)


def directory():
    rows = []
    for group, slugs in GROUPS.items():
        for slug in slugs:
            base = key(slug)
            rows.append([(base + 'title', ''), (EXAMPLES[slug]['status'], ''), (base + 'best_for', '')])
    compare = guide_section('compare', 'features.home.compare_caption', inner=matrix_html(
        'features.home.compare_caption',
        ['guide.common.col_channel', 'guide.common.col_status', 'guide.common.col_best_for'], rows))
    scope = guide_section('scope', 'features.home.scope_title', body_keys=['features.home.scope_body'])
    model = guide_section('model', 'features.home.model_title', body_keys=['features.home.model_body'],
                          inner='<div class="guide-inline-links">' + link('/general-bots/llm/', 'general-bots.llm.title') + '</div>')
    sections = []
    for group, slugs in GROUPS.items():
        entries = []
        for slug in slugs:
            base = key(slug)
            entries.append(f'''<a class="topic" href="{route(slug)}">
              <img src="/img/standard/thumbs/{HERO.get(slug, "feature-" + slug)}.webp" alt="" width="448" height="252" loading="lazy" decoding="async">
              {label(base + 'label', 'h3')}
              {label(base + 'intro', 'p')}
              <span aria-hidden="true">→</span>
            </a>''')
        heading = label('features.' + group, 'h2', f' id="tab-{group if group != "core" else "personal"}"')
        sections.append(f'''<section class="st-container feature-group" id="{group}">
          {heading}
          <div class="topics">{''.join(entries)}</div>
        </section>''')
    content = compare + '\n    ' + scope + '\n    ' + model + '\n    ' + '\n    '.join(sections)
    buttons = (link('#compare', 'guide.common.compare_cta', 'st-button st-button-primary') +
               link('/apps/', 'standard.all_apps', 'st-button st-button-outline'))
    links = [link('/use-cases/', 'standard.nav_workflows'), link('/technical/', 'standard.docs'),
             link('https://features.generalbots.org/', 'standard.compare'), link('/contact/', 'nav.contact')]
    bcs = [('nav.home', '/'), ('nav.features', None)]
    return page('home', INDEX, cover('feature-ai-search', 'features.home.alt'), buttons, content, links,
                bcs, [breadcrumb_schema(bcs, INDEX)], og_type='website')


def example(slug):
    cfg = EXAMPLES[slug]
    base = key(slug)
    bcs = [('nav.home', '/'), ('nav.features', INDEX), (base + 'title', None)]
    body, pairs = closing_sections(base, docs=cfg['docs'])
    content = long_sections(base) + '\n    ' + example_section(slug) + '\n    ' + body
    buttons = (link('#setup', 'guide.common.setup_cta', 'st-button st-button-primary') +
               link(cfg['docs'], 'guide.common.docs', 'st-button st-button-outline'))
    links = [link(route(s), key(s) + 'label') for s in cfg['related']]
    badges = f'<div class="hero-badges"><span class="guide-chip">{label(cfg["status"])}</span></div>'
    return page(slug, route(slug), cover(HERO.get(slug, 'feature-' + slug), base + 'alt'), buttons, content, links,
                bcs, [breadcrumb_schema(bcs, route(slug)), faq_schema(pairs)], badges)


def model_guide():
    base = 'general-bots.llm.'
    bcs = [('nav.home', '/'), ('nav.features', INDEX), (base + 'title', None)]
    body, pairs = closing_sections(base, docs=BOOK + '13-ai-os/model-routing.md')
    headers = ''.join(label(base + k, 'th', ' scope="col"') for k in ('profile', 'input', 'output'))
    legacy = f'''<section class="st-container workbench feature-example" id="example" aria-labelledby="question">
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
        </div>
      </section>'''
    content = long_sections(base) + '\n    ' + legacy + '\n    ' + body
    buttons = (link('#setup', 'guide.common.setup_cta', 'st-button st-button-primary') +
               link(BOOK + '13-ai-os/model-routing.md', 'guide.common.docs', 'st-button st-button-outline'))
    links = [link('/features/llm-tools/', 'features.llm-tools.label'),
             link('/technical/', 'standard.docs'),
             link('/integrations/', 'nav.integrations')]
    badges = f'<div class="hero-badges"><span class="guide-chip">{label(base + "status")}</span></div>'
    return layout(base=base, route='/general-bots/llm/', photo=cover('general-bots-llm', base + 'alt'),
                  content=content, buttons=buttons, posts=('what-is-llm', 'llm-myths-2025', 'llm-boom-is-over'),
                  related=links, styles='\n  <link rel="stylesheet" href="/css/feature-guides.css">',
                  extra_class=' feature-guide long-guide', og_type='article',
                  breadcrumbs=bcs, extra_schema=[breadcrumb_schema(bcs, '/general-bots/llm/'), faq_schema(pairs)],
                  hero_badges=badges)


if __name__ == '__main__':
    write_page('/general-bots/llm/', model_guide())
    write_page(INDEX, directory())
    for name in EXAMPLES:
        write_page(route(name), example(name))
