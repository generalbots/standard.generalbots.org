#!/usr/bin/env python3
"""Build the team messaging examples before running build-localized-pages.py."""
from guide_layout import app_cover, cover, diagram, label, layout, link, photo_directory, write_page

INDEX = '/integrations/team-work/'
RUST = 'https://github.com/generalbots/generalbots/blob/main/botserver/'
GATEWAY = RUST + 'src/core/bot/messaging_gateway/'
# Retain the original URLs, bookmarks and related articles.
GUIDES = {
    'teams': ('whatsapp-microsoft-teams', 'gridTeamsB', 'team-repair', 'repair case reply',
              RUST + 'crates/botmsteams/src/webhook.rs'),
    'workspace': ('whatsapp-google-workspace', 'gridGWS', 'team-shuttle', 'shuttle space clock',
                  GATEWAY + 'contracts.rs'),
    'workplace': ('whatsapp-facebook-workplace', 'gridWP', 'team-shift', 'roster notice receipt',
                  'https://www.meta.com/workplace/'),
}
POSTS = {
    'home': ('rcs-vs-whatsapp', 'beyond-chatbots', 'saas-hidden-costs'),
    'teams': ('rcs-vs-whatsapp', 'beyond-chatbots', 'escape-from-bigtech'),
    'workspace': ('escape-from-bigtech', 'marginalized-e-mail-services', 'saas-hidden-costs'),
    'workplace': ('escape-from-bigtech', 'rcs-vs-whatsapp', 'beyond-chatbots'),
}


def route(name):
    return INDEX if name == 'home' else INDEX + GUIDES[name][0] + '/'


def page(name, photo, content, reference, related):
    home = name == 'home'
    primary = ('#examples', 'features.browse') if home else ('#example', 'features.example')
    source = 'teamwork.notice' if name == 'workplace' else 'features.reference'
    buttons = (link(*primary, 'st-button st-button-primary') +
               link(reference, source, 'st-button st-button-outline'))
    write_page(route(name), layout(
        base='teamwork.' + name + '.', route=route(name), photo=photo, content=content, buttons=buttons,
        posts=POSTS[name], related=related, series='teamwork.series', index=INDEX, collection=home,
        styles='\n  <link rel="stylesheet" href="/css/feature-guides.css">',
        extra_class=' feature-guide channel-guide', og_type='website' if home else 'article'))


def directory():
    entries = [(route(name), config[2], 'teamwork.' + name + '.') for name, config in GUIDES.items()]
    content = photo_directory('teamwork.choose', entries)
    related = [link('/integrations/channels/', 'channels.series'),
               link('/integrations/enterprise/', 'enterprise.series'),
               link('/use-cases/whatsapp-business-assistant/', 'standard.case_whatsapp_business_assistant_label'),
               link('/contact/#demo', 'standard.book')]
    page('home', app_cover('automations'), content, GATEWAY + 'session.rs', related)


def message(base, source, text):
    return f'''<figure class="channel-sample">
            {label(base + source, 'figcaption')}
            {label(base + text, 'blockquote')}
          </figure>'''


def guide(name):
    _, fragment, image, symbols, reference = GUIDES[name]
    base = 'teamwork.' + name + '.'
    beta = label('teamwork.beta', 'p', ' class="channel-beta"') if name == 'teams' else ''
    content = f'''<section class="st-container workbench feature-example" id="example" aria-labelledby="question">
        <div>
          {label('features.flow', 'h2', ' class="st-kicker"')}
          {diagram(base, symbols, 'team-flow')}
          {beta}
        </div>
        <div class="lesson" id="{fragment}">
          {label(base + 'question', 'h2', ' id="question"')}
          {message(base, 'origin', 'message')}
          <details>
            <summary>{label('teamwork.reveal')}</summary>
            {message(base, 'destination', 'suggested')}
            {label(base + 'answer', 'p')}
          </details>
          <div class="st-source-links">
            {link('/hosting/', 'standard.partner_cta')}
            {link('/contact/#demo', 'standard.book')}
          </div>
        </div>
      </section>'''
    # A retired service has no connector. Point readers to the two supported team channels.
    channels = {'teams': ('whatsapp', 'microsoft-teams'), 'workspace': ('whatsapp', 'google-chat'),
                'workplace': ('microsoft-teams', 'google-chat')}
    related = [link('/integrations/channels/' + slug + '/', 'channels.' + slug + '.title')
               for slug in channels[name]]
    related.extend(link(route(slug), 'teamwork.' + slug + '.title') for slug in GUIDES if slug != name)
    page(name, cover(image, base + 'alt'), content, reference, related)


if __name__ == '__main__':
    directory()
    for slug in GUIDES:
        guide(slug)
