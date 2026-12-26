#!/usr/bin/env python3
"""Render the channel directory and pilots, then run build-localized-pages.py."""
from guide_layout import app_cover, cover, diagram, label, layout, link, write_page

INDEX = '/integrations/channels/'
SOURCE = 'https://github.com/generalbots/generalbots/blob/main/botserver/'
GATEWAY = 'src/core/bot/messaging_gateway/'
GROUPS = {
    'service': ('whatsapp', 'web-chat', 'email'),
    'social': ('instagram', 'sms', 'facebook-pages'),
    'team': ('slack', 'microsoft-teams', 'google-chat'),
}
# Cover app (None for a dedicated photo), Rust reference, diagram, existing fragment.
CHANNELS = {
    'whatsapp': (None, 'crates/botwhatsapp/src/webhooks.rs', 'phone signature parcel', 'gridWA'),
    'web-chat': (None, GATEWAY + 'roster.rs', 'browser socket reply', 'gridWC'),
    'email': (None, 'crates/botemail/src/handlers/messages/reply_headers.rs', 'mail review send', 'gridEM'),
    'instagram': ('products', 'crates/botinstagram/src/webhook.rs', 'phone socket private', 'gridIG'),
    'sms': ('tickets', 'crates/botchannels/src/twilio_sms/send_sms.rs', 'phone route receipt', 'gridSMS'),
    'facebook-pages': ('crm', GATEWAY + 'contracts.rs', 'browser review private', 'gridFB'),
    'slack': ('automations', GATEWAY + 'contracts.rs', 'route thread parcel', 'gridSlack'),
    'microsoft-teams': ('meet', 'crates/botmsteams/src/webhook.rs', 'reply route agent', 'gridTeams'),
    'google-chat': ('calendar', GATEWAY + 'contracts.rs', 'route review schedule', 'gridGC'),
}
POSTS = {
    'home': ('beyond-chatbots', 'no-forms', 'rcs-vs-whatsapp'),
    'whatsapp': ('rcs-vs-whatsapp', 'no-forms', 'own-your-authenticator'),
    'web-chat': ('no-forms', 'beyond-chatbots', 'rcs-vs-whatsapp'),
    'email': ('marginalized-e-mail-services', 'escape-from-bigtech', 'saas-hidden-costs'),
    'instagram': ('rcs-vs-whatsapp', 'beyond-chatbots', 'no-forms'),
    'sms': ('rcs-vs-whatsapp', 'no-forms', 'own-your-authenticator'),
    'facebook-pages': ('escape-from-bigtech', 'rcs-vs-whatsapp', 'beyond-chatbots'),
    'slack': ('beyond-chatbots', 'mcp-is-the-new-api', 'no-forms'),
    'microsoft-teams': ('escape-from-bigtech', 'deswindonization', 'beyond-chatbots'),
    'google-chat': ('escape-from-bigtech', 'beyond-chatbots', 'mcp-is-the-new-api'),
}


def key(slug):
    return 'channels.' + slug + '.'


def route(slug):
    return INDEX if slug == 'home' else INDEX + slug + '/'


def page(slug, photo, content, primary, reference, links):
    home = slug == 'home'
    buttons = (link(*primary, 'st-button st-button-primary') +
               link(SOURCE + reference, 'features.reference', 'st-button st-button-outline'))
    return layout(base=key(slug), route=route(slug), photo=photo, content=content, buttons=buttons,
                  posts=POSTS[slug], related=links, collection=home, series='channels.series', index=INDEX,
                  styles='\n  <link rel="stylesheet" href="/css/feature-guides.css">',
                  extra_class=' feature-guide channel-guide', og_type='website' if home else 'article')


def directory():
    sections = []
    for group, names in GROUPS.items():
        entries = []
        for name in names:
            # The heading describes the link. The small cover is decorative.
            preview = ''
            if group == 'service':
                preview = (f'<img src="/img/standard/thumbs/channel-{name}.webp" alt="" '
                           'width="448" height="252" loading="lazy" decoding="async">')
            entries.append(f'''<a class="topic" href="{route(name)}">
              {preview}
              {label(key(name) + 'title', 'h3')}
              {label(key(name) + 'intro', 'p')}
              <span aria-hidden="true">→</span>
            </a>''')
        sections.append(f'''<section class="st-container feature-group" id="{group}">
          {label('channels.' + group, 'h2')}
          <div class="topics">{''.join(entries)}</div>
        </section>''')
    links = [link('/use-cases/whatsapp-business-assistant/', 'standard.case_whatsapp_business_assistant_label'),
             link('/features/', 'features.home.title'), link('/apps/', 'standard.all_apps'),
             link('/contact/#demo', 'standard.book')]
    return page('home', app_cover('handoff'), '\n'.join(sections), ('#service', 'features.browse'),
                GATEWAY + 'roster.rs', links)


def guide(slug, siblings):
    app, reference, symbols, fragment = CHANNELS[slug]
    base = key(slug)
    photo = app_cover(app) if app else cover('channel-' + slug, base + 'alt')
    beta = label('channels.beta', 'p', ' class="channel-beta"') if slug in ('whatsapp', 'microsoft-teams') else ''
    content = f'''<section class="st-container workbench feature-example" id="example" aria-labelledby="question">
        <div>
          {label('features.flow', 'h2', ' class="st-kicker"')}
          {diagram(base, symbols, 'channel-flow')}
          {beta}
        </div>
        <div class="lesson" id="{fragment}">
          {label(base + 'question', 'h2', ' id="question"')}
          <figure class="channel-sample">
            {label('channels.sample', 'figcaption')}
            {label(base + 'message', 'blockquote')}
          </figure>
          <details>
            <summary>{label('channels.verify')}</summary>
            {label(base + 'answer', 'p')}
          </details>
          <div class="st-source-links">
            {link('/hosting/', 'standard.partner_cta')}
            {link('/contact/#demo', 'standard.book')}
          </div>
        </div>
      </section>'''
    links = [link(route(name), key(name) + 'title') for name in siblings if name != slug]
    if slug == 'whatsapp':
        links.append(link('/use-cases/whatsapp-business-assistant/', 'standard.case_whatsapp_business_assistant_label'))
    links.append(link(INDEX, 'channels.home.title'))
    return page(slug, photo, content, ('#example', 'features.example'), reference, links)


if __name__ == '__main__':
    write_page(INDEX, directory())
    for group in GROUPS.values():
        for channel in group:
            write_page(route(channel), guide(channel, group))
