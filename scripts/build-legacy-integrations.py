#!/usr/bin/env python3
"""Build rebuilt legacy vertical pages and honest redirects for retired pages."""
from guide_layout import (breadcrumb_schema, cover, faq_html, faq_schema, flow_html, glance_html,
                          guide_section, label, layout, link, matrix_html, simple_steps, write_page)

SITE = 'https://standard.generalbots.org'
PAGES = {
    'finance': dict(
        route='/integrations/finance/', base='finance.page.', image='integrations-finance',
        docs='https://docs.generalbots.org/standard/en/09-automate/connectors-webhooks.html',
        related=[link('/billing/', 'nav.apps.billing'), link('/approvals/', 'nav.apps.approvals'),
                 link('/integrations/', 'nav.integrations'), link('/contact/#demo', 'standard.book')],
        next_links=[('/billing/', 'nav.apps.billing'), ('/approvals/', 'nav.apps.approvals'),
                    ('https://docs.generalbots.org/standard/en/09-automate/connectors-webhooks.html', 'guide.common.docs'),
                    ('/contact/#demo', 'standard.book')],
    ),
    'openai': dict(
        route='/integrations/virtual-assistants/chat-gpt/', base='openai.page.', image='integrations-openai',
        docs='https://github.com/generalbots/botbook/blob/main/src/10-configuration-deployment/llm-config.md',
        related=[link('/general-bots/llm/', 'general-bots.llm.title'),
                 link('/features/llm-tools/', 'features.llm-tools.label'),
                 link('/integrations/', 'nav.integrations'), link('/contact/#demo', 'standard.book')],
        next_links=[('/general-bots/llm/', 'general-bots.llm.title'),
                    ('/features/llm-tools/', 'features.llm-tools.label'),
                    ('https://github.com/generalbots/botbook/blob/main/src/10-configuration-deployment/llm-config.md', 'guide.common.docs'),
                    ('/contact/#demo', 'standard.book')],
        posts=('what-is-llm', 'llm-myths-2025', 'llm-boom-is-over'),
    ),
}


def build_guide(name):
    cfg = PAGES[name]
    base = cfg['base']
    route = cfg['route']
    bcs = [('nav.home', '/'), ('nav.integrations', '/integrations/'), (base + 'title', None)]
    rows = [[(base + f'matrix_r{i}_cap', ''), (base + f'matrix_r{i}_val', '')] for i in range(1, 5)]
    pairs = [(base + f'faq{i}_q', base + f'faq{i}_a') for i in range(1, 6)]
    content = '\n    '.join([
        guide_section('overview', 'guide.common.at_a_glance', inner=glance_html([
            ('guide.common.provider', base + 'provider'),
            ('guide.common.best_for', base + 'best_for'),
            ('guide.common.prerequisites', base + 'prereq'),
            ('guide.common.status', base + 'status_detail'),
        ])),
        guide_section('capabilities', 'guide.common.capabilities', inner=matrix_html(
            base + 'matrix_caption', ['guide.common.col_capability', 'guide.common.col_support'], rows)),
        guide_section('architecture', 'guide.common.architecture', inner=flow_html(
            [base + f'flow{i}' for i in range(1, 5)])),
        guide_section('setup', 'guide.common.setup', inner=simple_steps(
            [(base + f'setup{i}_t', base + f'setup{i}_b') for i in range(1, 5)])),
        guide_section('security', 'guide.common.security', body_keys=[base + 'security']),
        guide_section('operations', 'guide.common.operations', body_keys=[base + 'ops1', base + 'ops2']),
        faq_html(pairs),
        guide_section('next-steps', 'guide.common.next_steps',
                      inner='<div class="guide-inline-links">' + ''.join(link(h, k) for h, k in cfg['next_links']) + '</div>'),
    ])
    buttons = (link('#setup', 'guide.common.setup_cta', 'st-button st-button-primary') +
               link(cfg['docs'], 'guide.common.docs', 'st-button st-button-outline'))
    badges = f'<div class="hero-badges"><span class="guide-chip">{label("guide.common.supported")}</span></div>'
    return layout(
        base=base, route=route, photo=cover(cfg['image'], base + 'alt'), content=content,
        buttons=buttons, posts=cfg.get('posts', ('beyond-chatbots', 'saas-hidden-costs', 'digital-twins')),
        related=cfg['related'], collection=False, series='nav.integrations', index='/integrations/',
        extra_class=' feature-guide long-guide', breadcrumbs=bcs,
        extra_schema=[breadcrumb_schema(bcs, route), faq_schema(pairs)], hero_badges=badges)


def redirect(route, target, title, link_text):
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title} | General Bots Standard</title>
  <meta name="robots" content="noindex, follow">
  <meta http-equiv="refresh" content="0; url={target}">
  <link rel="canonical" href="{SITE}{target}">
</head>
<body><main><h1>{title}</h1><p>This page has moved. <a href="{target}">{link_text}</a></p></main></body>
</html>'''
    return html


if __name__ == '__main__':
    for name in PAGES:
        write_page(PAGES[name]['route'], build_guide(name))
    write_page('/integrations/virtual-assistants/alexa/',
               redirect('/integrations/virtual-assistants/alexa/', '/integrations/',
                        'Alexa integration retired', 'Continue to integrations'))
    write_page('/integrations/virtual-assistants/microsoft-copilot/',
               redirect('/integrations/virtual-assistants/microsoft-copilot/', '/integrations/enterprise/sharepoint/',
                        'Microsoft Copilot guidance moved', 'Continue to SharePoint integration guidance'))
