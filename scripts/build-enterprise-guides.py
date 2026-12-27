#!/usr/bin/env python3
"""Generate long-form enterprise integration guides before running build-localized-pages.py."""
from guide_layout import (app_cover, breadcrumb_schema, cover, diagram, faq_html, faq_schema, flow_html,
                          glance_html, guide_section, label, layout, link, matrix_html, photo_directory,
                          simple_steps, write_page)

INDEX = '/integrations/enterprise/'
RUST = 'https://github.com/generalbots/generalbots/blob/main/botserver/crates/'
GUIDES = {
    'sharepoint': dict(fragment='gridSP', symbols='list mapping validate', status='guide.common.partial',
                       direction='guide.common.outbound', rows=4, setup=4, faq=5,
                       docs='https://learn.microsoft.com/graph/api/resources/sharepoint',
                       app=('/integrations/', 'nav.integrations')),
    'minio': dict(fragment='gridMinio', symbols='bucket transfer compare', status='guide.common.manual',
                  direction='guide.common.outbound', rows=4, setup=4, faq=5,
                  docs='https://github.com/generalbots/botbook/blob/main/src/10-configuration-deployment/otterio.md',
                  app=('/drive/', 'nav.apps.drive')),
    'project': dict(fragment='gridProject', symbols='xml calendar schedule', status='guide.common.preview',
                    direction='guide.common.inbound', rows=4, setup=4, faq=5,
                    docs='https://docs.generalbots.org/standard/en/05-plan/goals-projects.html',
                    app=('/apps/', 'standard.all_apps')),
}
POSTS = {
    'home': ('beyond-chatbots', 'saas-hidden-costs', 'digital-twins'),
    'sharepoint': ('deswindonization', 'escape-from-bigtech', 'marginalized-e-mail-services'),
    'minio': ('escape-from-bigtech', 'saas-hidden-costs', 'the-economic-impact-of-us-tariffs-on-ai'),
    'project': ('beyond-chatbots', 'digital-twins', 'cost-effective-bot-orchestration'),
}


def key(slug):
    return 'enterprise.' + slug + '.'


def page(slug, photo, content, buttons, related, breadcrumbs, extra_schema):
    home = slug == 'home'
    route = INDEX if home else INDEX + slug + '/'
    return layout(
        base='enterprise.' + slug + '.', route=route, photo=photo, content=content, buttons=buttons,
        posts=POSTS[slug], related=related, collection=home, series='enterprise.series', index=INDEX,
        styles='\n  <link rel="stylesheet" href="/css/feature-guides.css">',
        extra_class=' feature-guide channel-guide long-guide', og_type='website' if home else 'article',
        breadcrumbs=breadcrumbs, extra_schema=extra_schema)


def directory():
    rows = []
    for slug in GUIDES:
        base = key(slug)
        cfg = GUIDES[slug]
        rows.append([(base + 'title', ''), (cfg['status'], ''), (cfg['direction'], ''), (base + 'best_for', '')])
    compare = guide_section('compare', 'enterprise.home.compare_caption', inner=matrix_html(
        'enterprise.home.compare_caption',
        ['guide.common.col_channel', 'guide.common.col_status', 'guide.common.col_direction', 'guide.common.col_best_for'],
        rows))
    entries = [(INDEX + slug + '/', 'enterprise-' + slug, 'enterprise.' + slug + '.') for slug in GUIDES]
    cards = photo_directory('enterprise.choose', entries)
    scope = guide_section('scope', 'enterprise.home.scope_title', body_keys=['enterprise.home.scope_body', 'enterprise.home.docs_note'])
    content = compare + '\n    ' + cards + '\n    ' + scope
    related = [link('/integrations/', 'apps.integrations.title'), link('/drive/', 'apps.drive.title'),
               link('/integrations/channels/', 'channels.series'), link('/contact/#demo', 'standard.book')]
    bcs = [('nav.home', '/'), ('nav.integrations', '/integrations/'), ('enterprise.series', None)]
    return page('home', app_cover('integrations'), content,
                (link('#compare', 'guide.common.compare_cta', 'st-button st-button-primary') +
                 link('/integrations/', 'nav.integrations', 'st-button st-button-outline')),
                related, bcs, [breadcrumb_schema(bcs, INDEX)])


def sample(slug, base):
    # Product names, SKUs and amounts stay paired with the instructions in every edition.
    if slug == 'sharepoint':
        rows = [('AX-17', '12'), ('BX-04', label(base + 'quantity'))]
    elif slug == 'minio':
        rows = [('MinIO', '8192'), ('Drive', '8120')]
    else:
        rows = [(label(base + 'assembly'), '4'), (label(base + 'inspection'), '2')]
    body = ''.join(f'<tr><th scope="row">{item}</th><td>{value}</td></tr>' for item, value in rows)
    return f'''<table>
            {label(base + 'caption', 'caption')}
            <thead><tr>
              {label(base + 'item', 'th', ' scope="col"')}
              {label(base + 'value', 'th', ' scope="col"')}
            </tr></thead>
            <tbody>{body}</tbody>
          </table>'''


def guide(slug):
    cfg = GUIDES[slug]
    base = key(slug)
    bcs = [('nav.home', '/'), ('nav.integrations', '/integrations/'), ('enterprise.series', INDEX), (base + 'title', None)]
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
          {diagram(base, cfg['symbols'], 'enterprise-flow')}
        </div>
        <div class="lesson" id="{cfg['fragment']}">
          {label(base + 'question', 'h2', ' id="question"')}
          {sample(slug, base)}
          <details>
            <summary>{label('enterprise.explain')}</summary>
            {label(base + 'answer', 'p')}
          </details>
        </div>
      </section>'''
    security = guide_section('security', 'guide.common.security', body_keys=[base + 'security'])
    ops = guide_section('operations', 'guide.common.operations', body_keys=[base + 'ops1', base + 'ops2'])
    pairs = [(base + f'faq{i}_q', base + f'faq{i}_a') for i in range(1, cfg['faq'] + 1)]
    faq = faq_html(pairs)
    app_href, app_key = cfg['app']
    nexts = guide_section('next-steps', 'guide.common.next_steps', inner='<div class="guide-inline-links">' + ''.join([
        link(cfg['docs'], 'guide.common.docs'), link(INDEX, 'enterprise.series'),
        link(app_href, app_key), link('/contact/#demo', 'standard.book')]) + '</div>')
    content = '\n    '.join([glance, cap, arch, setup, legacy, security, ops, faq, nexts])
    related = [link(INDEX + name + '/', 'enterprise.' + name + '.title') for name in GUIDES if name != slug]
    related.append({
        'sharepoint': link('/integrations/', 'apps.integrations.title'),
        'minio': link('/drive/', 'apps.drive.title'),
        'project': link('https://features.generalbots.org/apps/project.html', 'apps.project.title'),
    }[slug])
    buttons = (link('#setup', 'guide.common.setup_cta', 'st-button st-button-primary') +
               link(cfg['docs'], 'guide.common.docs', 'st-button st-button-outline'))
    badges = (f'<div class="hero-badges"><span class="guide-chip">{label(cfg["status"])}</span>'
              f'<span class="guide-chip">{label(cfg["direction"])}</span></div>')
    return layout(
        base=base, route=INDEX + slug + '/', photo=cover('enterprise-' + slug, base + 'alt'), content=content,
        buttons=buttons, posts=POSTS[slug], related=related, collection=False, series='enterprise.series', index=INDEX,
        styles='\n  <link rel="stylesheet" href="/css/feature-guides.css">',
        extra_class=' feature-guide channel-guide long-guide', og_type='article',
        breadcrumbs=bcs, extra_schema=[breadcrumb_schema(bcs, INDEX + slug + '/'), faq_schema(pairs)], hero_badges=badges)


if __name__ == '__main__':
    write_page(INDEX, directory())
    for name in GUIDES:
        write_page(INDEX + name + '/', guide(name))
