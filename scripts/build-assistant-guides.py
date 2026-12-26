#!/usr/bin/env python3
"""Build the virtual assistant directory and four exercises before build-localized-pages.py."""
from guide_layout import app_cover, cover, diagram, label, layout, link, photo_directory, write_page

INDEX = '/integrations/virtual-assistants/'
FINANCE = '/integrations/finance/'
RUST = 'https://github.com/generalbots/generalbots/blob/main/botserver/'
# Keep the original bookmarks and related reading on each guide.
EXAMPLES = {
    'alexa': ('gridAlexa', 'guide-voice', 'voice branch hours',
              'https://developer.amazon.com/en-US/docs/alexa/custom-skills/request-and-response-json-reference.html'),
    'chat-gpt': ('gridGPT', 'guide-api', 'account authorize usage',
                 RUST + 'src/core/ai_accounts_chatgpt/mod.rs'),
    'microsoft-copilot': ('gridCopilot', 'guide-access', 'library lock compare',
                          'https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-add-sharepoint'),
    'finance': ('gridFin1', 'guide-bank', 'bank match ledger',
                RUST + 'crates/botbanking/src/feed_core.rs'),
}
POSTS = {
    'home': ('beyond-chatbots', 'what-is-llm', 'basic-llm-tools'),
    'alexa': ('beyond-chatbots', 'no-forms', 'rcs-vs-whatsapp'),
    'chat-gpt': ('carl-vs-wilson', 'llm-myths-2025', 'the-economic-impact-of-us-tariffs-on-ai'),
    'microsoft-copilot': ('carl-vs-wilson', 'deswindonization', 'escape-from-bigtech'),
    'finance': ('beyond-chatbots', 'cost-effective-bot-orchestration', 'digital-twins'),
}


def route(name):
    if name == 'finance':
        return FINANCE
    return INDEX if name == 'home' else INDEX + name + '/'


def page(name, photo, content, secondary, related):
    home = name == 'home'
    primary = ('#examples', 'features.browse') if home else ('#example', 'features.example')
    buttons = (link(*primary, 'st-button st-button-primary') +
               link(*secondary, 'st-button st-button-outline'))
    series, index = ('guide.series', '/resources/') if name == 'finance' else ('assistants.series', INDEX)
    write_page(route(name), layout(
        base='assistants.' + name + '.', route=route(name), photo=photo, content=content, buttons=buttons,
        posts=POSTS[name], related=related, series=series, index=index, collection=home,
        styles='\n  <link rel="stylesheet" href="/css/feature-guides.css">',
        extra_class=' feature-guide channel-guide', og_type='website' if home else 'article'))


def directory():
    entries = [(route(name), config[1], 'assistants.' + name + '.')
               for name, config in EXAMPLES.items() if name != 'finance']
    related = [link('/integrations/channels/', 'channels.series'),
               link('/integrations/enterprise/', 'enterprise.series'),
               link('/integrations/team-work/', 'teamwork.series'),
               link('/contact/#demo', 'standard.book')]
    page('home', app_cover('chat'), photo_directory('assistants.choose', entries),
         ('/general-bots/llm/', 'general-bots.llm.title'), related)


def sample(name, base):
    if name == 'finance':
        headings = ''.join(label(base + k, 'th', ' scope="col"') for k in ('run', 'transaction', 'amount'))
        return f'''<table id="gridFin2">
            {label(base + 'caption', 'caption')}
            <thead><tr>{headings}</tr></thead>
            <tbody>
              <tr><th scope="row">1</th><td>TX-81</td><td>120</td></tr>
              <tr><th scope="row">2</th><td>TX-81</td><td>120</td></tr>
              <tr><th scope="row">3</th><td>TX-82</td><td>120</td></tr>
            </tbody>
          </table>'''
    return f'''<figure class="channel-sample">
            {label(base + 'caption', 'figcaption')}
            {label(base + 'message', 'blockquote')}
          </figure>'''


def guide(name):
    fragment, image, symbols, reference = EXAMPLES[name]
    base = 'assistants.' + name + '.'
    bookmark = ' id="gridFin3"' if name == 'finance' else ''
    content = f'''<section class="st-container workbench feature-example" id="example" aria-labelledby="question">
        <div>
          {label('features.flow', 'h2', ' class="st-kicker"')}
          {diagram(base, symbols, 'assistant-flow')}
        </div>
        <div class="lesson" id="{fragment}">
          {label(base + 'question', 'h2', ' id="question"')}
          {sample(name, base)}
          <details{bookmark}>
            <summary>{label('features.check')}</summary>
            {label(base + 'answer', 'p')}
          </details>
          <div class="st-source-links">
            {link('/hosting/', 'standard.partner_cta')}
            {link('/contact/#demo', 'standard.book')}
          </div>
        </div>
      </section>'''
    if name == 'finance':
        related = [link('/features/talk-to-data/', 'features.talk-to-data.title'),
                   link('/integrations/enterprise/', 'enterprise.series'),
                   link(INDEX, 'assistants.series')]
    else:
        related = [link(route(slug), 'assistants.' + slug + '.title')
                   for slug in EXAMPLES if slug not in (name, 'finance')]
        related.extend([link('/chat/', 'nav.apps.chat'), link('/general-bots/llm/', 'general-bots.llm.title')])
    page(name, cover(image, base + 'alt'), content, (reference, 'features.reference'), related)


if __name__ == '__main__':
    directory()
    for slug in EXAMPLES:
        guide(slug)
