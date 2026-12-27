#!/usr/bin/env python3
"""Render the channel directory and long-form channel guides, then run build-localized-pages.py."""
from html import escape
from guide_layout import (ROOT, TEXT, app_cover, breadcrumb, breadcrumb_schema, cards_html, cover,
                          diagram, faq_html, faq_schema, flow_html, glance_html, guide_section,
                          key_text, label, layout, link, matrix_html, simple_steps, write_page)

INDEX = '/integrations/channels/'
SOURCE = 'https://github.com/generalbots/generalbots/blob/main/botserver/'
GATEWAY = 'src/core/bot/messaging_gateway/'
GROUPS = {
    'service': ('whatsapp', 'web-chat', 'email'),
    'social': ('instagram', 'sms', 'facebook-pages'),
    'team': ('slack', 'microsoft-teams', 'google-chat'),
}
# app cover, doc URL, diagram symbols, legacy fragment, status/direction keys, section lengths, providers matrix
CHANNELS = {
    'whatsapp': dict(app=None, symbols='phone signature parcel', fragment='gridWA',
                     status='guide.common.beta', direction='guide.common.two_way',
                     matrix=4, setup=4, faq=5, flow=4,
                     docs='https://docs.generalbots.org/standard/en/10-channels/whatsapp.html'),
    'web-chat': dict(app=None, symbols='browser socket reply', fragment='gridWC',
                     status='guide.common.supported', direction='guide.common.two_way',
                     matrix=4, setup=4, faq=5, flow=4,
                     docs='https://docs.generalbots.org/standard/en/02-talk/chat.html'),
    'email': dict(app=None, symbols='mail review send', fragment='gridEM',
                  status='guide.common.supported', direction='guide.common.two_way',
                  matrix=7, setup=5, faq=7, flow=4, providers=4,
                  docs='https://docs.generalbots.org/standard/en/07-mail/mail.html'),
    'instagram': dict(app='products', symbols='phone socket private', fragment='gridIG',
                      status='guide.common.supported', direction='guide.common.two_way',
                      matrix=4, setup=4, faq=5, flow=4,
                      docs='https://docs.generalbots.org/standard/en/10-channels/telegram-instagram.html'),
    'sms': dict(app='tickets', symbols='phone route receipt', fragment='gridSMS',
                status='guide.common.beta', direction='guide.common.outbound',
                matrix=4, setup=4, faq=5, flow=4,
                docs='https://github.com/generalbots/botbook/blob/main/src/10-configuration-deployment/sms-providers.md'),
    'facebook-pages': dict(app='crm', symbols='browser review private', fragment='gridFB',
                           status='guide.common.outbound_only', direction='guide.common.outbound',
                           matrix=4, setup=4, faq=5, flow=4,
                           docs='https://docs.generalbots.org/standard/en/09-automate/connectors-webhooks.html'),
    'slack': dict(app='automations', symbols='route thread parcel', fragment='gridSlack',
                  status='guide.common.outbound_only', direction='guide.common.outbound',
                  matrix=4, setup=4, faq=5, flow=4,
                  docs='https://docs.generalbots.org/standard/en/09-automate/connectors-webhooks.html'),
    'microsoft-teams': dict(app='meet', symbols='reply route agent', fragment='gridTeams',
                            status='guide.common.beta', direction='guide.common.two_way',
                            matrix=4, setup=4, faq=5, flow=4,
                            docs='https://docs.generalbots.org/standard/en/10-channels/microsoft-teams.html'),
    'google-chat': dict(app='calendar', symbols='route review schedule', fragment='gridGC',
                        status='guide.common.outbound_only', direction='guide.common.outbound',
                        matrix=4, setup=4, faq=5, flow=4,
                        docs='https://docs.generalbots.org/standard/en/09-automate/connectors-webhooks.html'),
}
POSTS = {
    'home': ('beyond-chatbots', 'no-forms', 'rcs-vs-whatsapp'),
    'whatsapp': ('rcs-vs-whatsapp', 'no-forms', 'own-your-authenticator'),
    'web-chat': ('no-forms', 'beyond-chatbots', 'rcs-vs-whatsapp'),
    'email': ('marginalized-e-mail-services', 'escape-from-bigtech', 'saas-hidden-costs'),
    'instagram': ('marginalized-e-mail-services', 'escape-from-bigtech', 'saas-hidden-costs'),
    'sms': ('rcs-vs-whatsapp', 'no-forms', 'own-your-authenticator'),
    'facebook-pages': ('escape-from-bigtech', 'rcs-vs-whatsapp', 'beyond-chatbots'),
    'slack': ('beyond-chatbots', 'mcp-is-the-new-api', 'no-forms'),
    'microsoft-teams': ('escape-from-bigtech', 'deswindonization', 'beyond-chatbots'),
    'google-chat': ('beyond-chatbots', 'mcp-is-the-new-api', 'escape-from-bigtech'),
}


def key(slug):
    return 'channels.' + slug + '.'


def route(slug):
    return INDEX if slug == 'home' else INDEX + slug + '/'


def hero(slug):
    base = key(slug)
    dedicated = ROOT / f'img/standard/channel-{slug}.webp'
    if dedicated.exists() and (base + 'alt') in TEXT:
        return cover('channel-' + slug, base + 'alt')
    app = CHANNELS[slug]['app']
    return app_cover(app) if app else cover('channel-' + slug, base + 'alt')


def hero_badges(slug):
    cfg = CHANNELS[slug]
    base = key(slug)
    return (f'<div class="hero-badges"><span class="guide-chip">{label(cfg["status"])}</span>'
            f'<span class="guide-chip">{label(cfg["direction"])}</span></div>')


def long_sections(slug):
    cfg = CHANNELS[slug]
    base = key(slug)
    out = []
    out.append(guide_section('overview', 'guide.common.at_a_glance', inner=glance_html([
        ('guide.common.provider', base + 'provider'),
        ('guide.common.best_for', base + 'best_for'),
        ('guide.common.prerequisites', base + 'prereq'),
        ('guide.common.status', base + 'status_detail'),
    ])))
    rows = [[(base + f'matrix_r{i}_cap', ''), (base + f'matrix_r{i}_val', '')] for i in range(1, cfg['matrix'] + 1)]
    out.append(guide_section('capabilities', 'guide.common.capabilities', inner=matrix_html(
        base + 'matrix_caption',
        ['guide.common.col_capability', 'guide.common.col_support'], rows)))
    if cfg.get('providers'):
        prows = [[(base + f'providers_r{i}_c{j}', '') for j in (1, 2, 3)] for i in range(1, cfg['providers'] + 1)]
        out.append(guide_section('providers', base + 'providers_caption', inner=matrix_html(
            base + 'providers_caption',
            [base + 'providers_col_connection', base + 'providers_col_auth', base + 'providers_col_notes'],
            prows)))
    if slug == 'email':
        fig = (f'<figure class="guide-figure"><img src="/img/standard/email-mail-screen.svg" width="960" height="600" '
               f'loading="lazy" decoding="async" alt="{escape(key_text("channels.email.screen_alt"))}" '
               f'data-i18n-attr="alt:channels.email.screen_alt">'
               f'{label("channels.email.screen_caption", "figcaption")}</figure>')
        out.append(guide_section('interface', 'app_page.interface', inner=fig))
    out.append(guide_section('architecture', 'guide.common.architecture', inner=flow_html(
        [base + f'flow{i}' for i in range(1, cfg['flow'] + 1)])))
    out.append(guide_section('setup', 'guide.common.setup', inner=simple_steps(
        [(base + f'setup{i}_t', base + f'setup{i}_b') for i in range(1, cfg['setup'] + 1)])))
    return '\n    '.join(out)


def legacy_example(slug):
    cfg = CHANNELS[slug]
    base = key(slug)
    beta = label('channels.beta', 'p', ' class="channel-beta"') if slug in ('whatsapp', 'microsoft-teams') else ''
    return f'''<section class="st-container workbench feature-example" id="example" aria-labelledby="question">
        <div>
          {label('features.flow', 'h2', ' class="st-kicker"')}
          {diagram(base, cfg['symbols'], 'channel-flow')}
          {beta}
        </div>
        <div class="lesson" id="{cfg['fragment']}">
          {label(base + 'question', 'h2', ' id="question"')}
          <figure class="channel-sample">
            {label('channels.sample', 'figcaption')}
            {label(base + 'message', 'blockquote')}
          </figure>
          <details>
            <summary>{label('channels.verify')}</summary>
            {label(base + 'answer', 'p')}
          </details>
        </div>
      </section>'''


def closing_sections(slug):
    cfg = CHANNELS[slug]
    base = key(slug)
    out = []
    out.append(guide_section('security', 'guide.common.security', body_keys=[base + 'security_body']))
    out.append(guide_section('operations', 'guide.common.operations', body_keys=[base + 'ops1', base + 'ops2']))
    pairs = [(base + f'faq{i}_q', base + f'faq{i}_a') for i in range(1, cfg['faq'] + 1)]
    out.append(faq_html(pairs))
    links = [link(cfg['docs'], 'guide.common.docs'), link(INDEX, 'channels.series')]
    if slug == 'email':
        links.insert(0, link('/mail/', 'nav.apps.mail'))
    if slug == 'whatsapp':
        links.append(link('/use-cases/whatsapp-business-assistant/', 'standard.case_whatsapp_business_assistant_label'))
    links.append(link('/contact/#demo', 'standard.book'))
    out.append(guide_section('next-steps', 'guide.common.next_steps',
                             inner='<div class="guide-inline-links">' + ''.join(links) + '</div>'))
    return ('\n    '.join(out), pairs)


def directory():
    sections = []
    for group, names in GROUPS.items():
        entries = []
        for name in names:
            base = key(name)
            preview_name = f'channel-{name}'
            if not (ROOT / f'img/standard/thumbs/{preview_name}.webp').exists():
                app = CHANNELS[name]['app']
                preview_name = app if app and (ROOT / f'img/standard/thumbs/{app}.webp').exists() else 'integrations'
            entries.append(f'''<a class="topic" href="{route(name)}">
              <img src="/img/standard/thumbs/{preview_name}.webp" width="448" height="252" loading="lazy" decoding="async" alt="">
              {label(base + 'title', 'h3')}
              {label(base + 'intro', 'p')}
              <span aria-hidden="true">→</span>
            </a>''')
        sections.append(f'''<section class="st-container feature-group" id="{group}">
          {label('channels.' + group, 'h2')}
          <div class="topics">{''.join(entries)}</div>
        </section>''')
    rows = []
    for names in GROUPS.values():
        for name in names:
            base = key(name)
            cfg = CHANNELS[name]
            rows.append([(base + 'title', ''), (cfg['status'], ''), (cfg['direction'], ''), (base + 'best_for', '')])
    compare = guide_section('compare', 'guide.common.channel_compare_caption', inner=matrix_html(
        'guide.common.channel_compare_caption',
        ['guide.common.col_channel', 'guide.common.col_status', 'guide.common.col_direction', 'guide.common.col_best_for'],
        rows), cls='st-container guide-section guide-directory-section')
    content = compare + '\n    ' + '\n    '.join(sections)
    links = [link('/use-cases/whatsapp-business-assistant/', 'standard.case_whatsapp_business_assistant_label'),
             link('/features/', 'features.home.title'), link('/apps/', 'standard.all_apps'),
             link('/contact/#demo', 'standard.book')]
    bcs = [('nav.home', '/'), ('nav.integrations', '/integrations/'), ('channels.series', None)]
    photo = cover('channel-directory', 'channels.home.alt') if (ROOT / 'img/standard/channel-directory.webp').exists() and 'channels.home.alt' in TEXT else app_cover('handoff')
    buttons = (link('#compare', 'guide.common.compare_cta', 'st-button st-button-primary') +
               link('/integrations/', 'nav.integrations', 'st-button st-button-outline'))
    return layout(
        base=key('home'), route=INDEX, photo=photo, content=content, buttons=buttons,
        posts=POSTS['home'], related=links, collection=True, series='channels.series', index=INDEX,
        styles='\n  <link rel="stylesheet" href="/css/feature-guides.css">',
        extra_class=' feature-guide channel-guide long-guide', og_type='website',
        breadcrumbs=bcs, extra_schema=[breadcrumb_schema(bcs, INDEX)])


def guide(slug, siblings):
    cfg = CHANNELS[slug]
    base = key(slug)
    bcs = [('nav.home', '/'), ('nav.integrations', '/integrations/'), ('channels.series', INDEX), (base + 'title', None)]
    body, pairs = closing_sections(slug)
    content = long_sections(slug) + '\n    ' + legacy_example(slug) + '\n    ' + body
    links = [link(route(name), key(name) + 'title') for name in siblings if name != slug]
    if slug == 'whatsapp':
        links.append(link('/use-cases/whatsapp-business-assistant/', 'standard.case_whatsapp_business_assistant_label'))
    links.append(link(INDEX, 'channels.home.title'))
    if slug == 'email':
        links.append(link('/mail/', 'nav.apps.mail'))
    buttons = (link('#setup', 'guide.common.setup_cta', 'st-button st-button-primary') +
               link(cfg['docs'], 'guide.common.docs', 'st-button st-button-outline'))
    extra = [breadcrumb_schema(bcs, route(slug)), faq_schema(pairs)]
    return layout(
        base=base, route=route(slug), photo=hero(slug), content=content, buttons=buttons,
        posts=POSTS[slug], related=links, collection=False, series='channels.series', index=INDEX,
        styles='\n  <link rel="stylesheet" href="/css/feature-guides.css">',
        extra_class=' feature-guide channel-guide long-guide', og_type='article',
        breadcrumbs=bcs, extra_schema=extra, hero_badges=hero_badges(slug))


if __name__ == '__main__':
    write_page(INDEX, directory())
    for group in GROUPS.values():
        for channel in group:
            write_page(route(channel), guide(channel, group))
