#!/usr/bin/env python3
"""Build the team messaging guides before running build-localized-pages.py."""
from guide_layout import (app_cover, breadcrumb_schema, cover, diagram, faq_html, faq_schema, flow_html,
                          glance_html, guide_section, label, layout, link, matrix_html, photo_directory,
                          simple_steps, write_page)

INDEX = '/integrations/team-work/'
RUST = 'https://github.com/generalbots/generalbots/blob/main/botserver/'
GATEWAY = RUST + 'src/core/bot/messaging_gateway/'
GUIDES = {
    'teams': dict(route_name='whatsapp-microsoft-teams', fragment='gridTeamsB', image='team-repair',
                  symbols='repair case reply', status='guide.common.beta', direction='guide.common.two_way',
                  rows=4, setup=4, faq=5),
    'workspace': dict(route_name='whatsapp-google-workspace', fragment='gridGWS', image='team-shuttle',
                      symbols='shuttle space clock', status='guide.common.supported', direction='guide.common.two_way',
                      rows=4, setup=4, faq=5),
    'workplace': dict(route_name='whatsapp-facebook-workplace', fragment='gridWP', image='team-shift',
                      symbols='roster notice receipt', status='guide.common.retired', direction='guide.common.outbound_only',
                      rows=4, setup=4, faq=5),
}
POSTS = {
    'home': ('rcs-vs-whatsapp', 'beyond-chatbots', 'saas-hidden-costs'),
    'teams': ('rcs-vs-whatsapp', 'beyond-chatbots', 'escape-from-bigtech'),
    'workspace': ('escape-from-bigtech', 'marginalized-e-mail-services', 'saas-hidden-costs'),
    'workplace': ('escape-from-bigtech', 'rcs-vs-whatsapp', 'beyond-chatbots'),
}


def route(name):
    return INDEX if name == 'home' else INDEX + GUIDES[name]['route_name'] + '/'


def key(name):
    return 'teamwork.' + name + '.'


def page(name, photo, content, buttons, related, breadcrumbs, extra_schema, badges=''):
    home = name == 'home'
    return layout(
        base=key(name), route=route(name), photo=photo, content=content, buttons=buttons,
        posts=POSTS[name], related=related, series='teamwork.series', index=INDEX, collection=home,
        styles='\n  <link rel="stylesheet" href="/css/feature-guides.css">',
        extra_class=' feature-guide channel-guide long-guide', og_type='website' if home else 'article',
        breadcrumbs=breadcrumbs, extra_schema=extra_schema, hero_badges=badges)


def directory():
    entries = [(route(name), cfg['image'], 'teamwork.' + name + '.') for name, cfg in GUIDES.items()]
    cards = photo_directory('teamwork.choose', entries)
    rows = []
    for name, cfg in GUIDES.items():
        base = key(name)
        rows.append([(base + 'title', ''), (cfg['status'], ''), (cfg['direction'], ''), (base + 'best_for', '')])
    compare = guide_section('compare', 'teamwork.home.compare_caption', inner=matrix_html(
        'teamwork.home.compare_caption',
        ['guide.common.col_channel', 'guide.common.col_status', 'guide.common.col_direction', 'guide.common.col_best_for'],
        rows))
    content = compare + '\n    ' + cards
    related = [link('/integrations/channels/', 'channels.series'),
               link('/integrations/enterprise/', 'enterprise.series'),
               link('/use-cases/whatsapp-business-assistant/', 'standard.case_whatsapp_business_assistant_label'),
               link('/contact/#demo', 'standard.book')]
    bcs = [('nav.home', '/'), ('nav.integrations', '/integrations/'), ('teamwork.series', None)]
    buttons = (link('#compare', 'guide.common.compare_cta', 'st-button st-button-primary') +
               link('/integrations/channels/', 'channels.series', 'st-button st-button-outline'))
    return page('home', cover('team-discussion', 'teamwork.home.alt'), content, buttons, related,
                bcs, [breadcrumb_schema(bcs, INDEX)])


def message(base, source, text):
    return f'''<figure class="channel-sample">
            {label(base + source, 'figcaption')}
            {label(base + text, 'blockquote')}
          </figure>'''


def guide(name):
    cfg = GUIDES[name]
    base = key(name)
    bcs = [('nav.home', '/'), ('nav.integrations', '/integrations/'), ('teamwork.series', INDEX), (base + 'title', None)]
    glance = guide_section('overview', 'guide.common.at_a_glance', inner=glance_html([
        ('guide.common.provider', base + 'provider'),
        ('guide.common.best_for', base + 'best_for'),
        ('guide.common.prerequisites', base + 'prereq'),
        ('guide.common.status', base + 'status_detail'),
    ]))
    rows = [[(base + f'matrix_r{i}_cap', ''), (base + f'matrix_r{i}_val', '')] for i in range(1, cfg['rows'] + 1)]
    cap = guide_section('capabilities', 'guide.common.capabilities', inner=matrix_html(
        base + 'matrix_caption', ['guide.common.col_capability', 'guide.common.col_support'], rows))
    arch = guide_section('architecture', 'guide.common.architecture', inner=flow_html([base + f'flow{i}' for i in range(1, 5)]))
    setup = guide_section('setup', 'guide.common.setup', inner=simple_steps(
        [(base + f'setup{i}_t', base + f'setup{i}_b') for i in range(1, cfg['setup'] + 1)]))
    legacy = f'''<section class="st-container workbench feature-example" id="example" aria-labelledby="question">
        <div>
          {label('features.flow', 'h2', ' class="st-kicker"')}
          {diagram(base, cfg['symbols'], 'team-flow')}
        </div>
        <div class="lesson" id="{cfg['fragment']}">
          {label(base + 'question', 'h2', ' id="question"')}
          {message(base, 'origin', 'message')}
          <details>
            <summary>{label('teamwork.reveal')}</summary>
            {message(base, 'destination', 'suggested')}
            {label(base + 'answer', 'p')}
          </details>
        </div>
      </section>'''
    security = guide_section('security', 'guide.common.security', body_keys=[base + 'security'])
    ops = guide_section('operations', 'guide.common.operations', body_keys=[base + 'ops1', base + 'ops2'])
    pairs = [(base + f'faq{i}_q', base + f'faq{i}_a') for i in range(1, cfg['faq'] + 1)]
    faq = faq_html(pairs)
    nexts = guide_section('next-steps', 'guide.common.next_steps', inner='<div class="guide-inline-links">' + ''.join([
        link(cfg.get('docs', 'https://docs.generalbots.org/standard/en/09-automate/connectors-webhooks.html'), 'guide.common.docs'),
        link(INDEX, 'teamwork.series'),
        link('/integrations/channels/', 'channels.series'),
        link('/contact/#demo', 'standard.book')]) + '</div>')
    content = '\n    '.join([glance, cap, arch, setup, legacy, security, ops, faq, nexts])
    channels = {'teams': ('whatsapp', 'microsoft-teams'), 'workspace': ('whatsapp', 'google-chat'),
                'workplace': ('google-chat', 'microsoft-teams')}
    related = [link('/integrations/channels/' + slug + '/', 'channels.' + slug + '.title') for slug in channels[name]]
    related.extend(link(route(slug), 'teamwork.' + slug + '.title') for slug in GUIDES if slug != name and slug != 'workplace')
    buttons = (link('#setup', 'guide.common.setup_cta', 'st-button st-button-primary') +
               link('https://docs.generalbots.org/standard/en/09-automate/connectors-webhooks.html', 'guide.common.docs', 'st-button st-button-outline'))
    badges = (f'<div class="hero-badges"><span class="guide-chip">{label(cfg["status"])}</span>'
              f'<span class="guide-chip">{label(cfg["direction"])}</span></div>')
    return page(name, cover(cfg['image'], base + 'alt'), content, buttons, related,
                bcs, [breadcrumb_schema(bcs, route(name)), faq_schema(pairs)], badges)


if __name__ == '__main__':
    write_page(INDEX, directory())
    for slug in GUIDES:
        write_page(route(slug), guide(slug))
