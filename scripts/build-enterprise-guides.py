#!/usr/bin/env python3
"""Generate the transfer examples before running build-localized-pages.py."""
from guide_layout import app_cover, cover, diagram, label, layout, link, write_page

INDEX = '/integrations/enterprise/'
RUST = 'https://github.com/generalbots/generalbots/blob/main/botserver/crates/'
# Existing fragment, technical reference, illustrated steps.
GUIDES = {
    'sharepoint': ('gridSP', 'botdrive/src/external/sharepoint/columns.rs', 'list mapping validate'),
    'minio': ('gridMinio', 'botdrive/src/storage_backends.rs', 'bucket transfer compare'),
    'project': ('gridProject', 'botproject/src/import/import_xml_fidelity.rs', 'xml calendar schedule'),
}
POSTS = {
    'home': ('beyond-chatbots', 'saas-hidden-costs', 'digital-twins'),
    'sharepoint': ('deswindonization', 'escape-from-bigtech', 'marginalized-e-mail-services'),
    'minio': ('escape-from-bigtech', 'saas-hidden-costs', 'the-economic-impact-of-us-tariffs-on-ai'),
    'project': ('beyond-chatbots', 'digital-twins', 'cost-effective-bot-orchestration'),
}


def page(slug, photo, content, primary, reference, related):
    home = slug == 'home'
    buttons = (link(*primary, 'st-button st-button-primary') +
               link(reference, 'features.reference', 'st-button st-button-outline'))
    route = INDEX if home else INDEX + slug + '/'
    write_page(route, layout(
        base='enterprise.' + slug + '.', route=route, photo=photo, content=content, buttons=buttons,
        posts=POSTS[slug], related=related, collection=home, series='enterprise.series', index=INDEX,
        styles='\n  <link rel="stylesheet" href="/css/feature-guides.css">',
        extra_class=' feature-guide channel-guide', og_type='website' if home else 'article'))


def directory():
    entries = []
    for slug in GUIDES:
        base = 'enterprise.' + slug + '.'
        entries.append(f'''<a class="topic" href="{INDEX}{slug}/">
            <img src="/img/standard/thumbs/enterprise-{slug}.webp" width="448" height="252"
                 loading="lazy" decoding="async" alt="">
            {label(base + 'title', 'h3')}
            {label(base + 'intro', 'p')}
            <span aria-hidden="true">→</span>
          </a>''')
    content = f'''<section class="st-container feature-group" id="examples">
        {label('enterprise.choose', 'h2')}
        <div class="topics">{''.join(entries)}</div>
      </section>'''
    related = [link('/integrations/', 'apps.integrations.title'), link('/drive/', 'apps.drive.title'),
               link('/integrations/channels/', 'channels.series'), link('/contact/#demo', 'standard.book')]
    page('home', app_cover('integrations'), content, ('#examples', 'features.browse'),
         'https://features.generalbots.org/apps/integrations.html', related)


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
    fragment, source, symbols = GUIDES[slug]
    base = 'enterprise.' + slug + '.'
    content = f'''<section class="st-container workbench feature-example" id="example" aria-labelledby="question">
        <div>
          {label('features.flow', 'h2', ' class="st-kicker"')}
          {diagram(base, symbols, 'enterprise-flow')}
        </div>
        <div class="lesson" id="{fragment}">
          {label(base + 'question', 'h2', ' id="question"')}
          {sample(slug, base)}
          <details>
            <summary>{label('enterprise.explain')}</summary>
            {label(base + 'answer', 'p')}
          </details>
          <div class="st-source-links">
            {link('/hosting/', 'standard.partner_cta')}
            {link('/contact/#demo', 'standard.book')}
          </div>
        </div>
      </section>'''
    related = [link(INDEX + name + '/', 'enterprise.' + name + '.title') for name in GUIDES if name != slug]
    related.append({
        'sharepoint': link('/integrations/', 'apps.integrations.title'),
        'minio': link('/drive/', 'apps.drive.title'),
        'project': link('https://features.generalbots.org/apps/project.html', 'apps.project.title'),
    }[slug])
    page(slug, cover('enterprise-' + slug, base + 'alt'), content,
         ('#example', 'features.example'), RUST + source, related)


if __name__ == '__main__':
    directory()
    for name in GUIDES:
        guide(name)
