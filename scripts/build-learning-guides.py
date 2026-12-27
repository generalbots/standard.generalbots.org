#!/usr/bin/env python3
"""Generate English Resources guides. Follow with build-localized-pages.py."""
from hashlib import sha256
from html import escape

from guide_layout import (ROOT, TEXT, breadcrumb_schema, cover, faq_html, faq_schema, glance_html,
                          guide_section, label, layout, link, simple_steps, write_page)

EXAMPLE = '/js/workshop.js'
VERSION = sha256((ROOT / EXAMPLE[1:]).read_bytes()).hexdigest()[:12]
BOOK = 'https://github.com/generalbots/botbook/blob/main/src/'
GUIDES = {
    'first': ('considering/onboard-support', 'launch', BOOK + '01-getting-started/installation.md',
              ['basic-for-everyone', 'basic-llm-tools', 'general-bots-ai-templates']),
    'basic': ('community/basic-course', 'basic', BOOK + '04-basic-scripting/keyword-talk.md',
              ['basic-for-everyone', 'basic-llm-tools', 'sdg-ai']),
    'science': ('already-using/data-science', 'analysis', 'https://features.generalbots.org/apps/sheet.html',
                ['digital-twins', 'illusion-of-intelligence', 'what-is-llm']),
}


# The hubs route readers to lessons. Each short guide connects three specific
# decisions to the corresponding application, technical reference or use case.
HUBS = {
    'considering': ('meet', ['first', 'ai-powered-org', 'case-studies', 'customers'],
                    ['carl-vs-wilson', 'cost-effective-bot-orchestration', 'llm-myths-2025']),
    'already-using': ('drive', ['science', 'essential-resources'],
                      ['beyond-chatbots', 'mcp-is-the-new-api', 'cost-effective-bot-orchestration']),
    'community': ('chat', ['basic', 'become-a-partner'],
                  ['why-pragmatismo-selected-open-source', 'sdg-ai', 'basic-for-everyone']),
}
TOPICS = {
    'customers': ('crm', ['handoff', 'products', 'approvals'],
                  ['carl-vs-wilson', 'escape-from-bigtech', 'why-pragmatismo-selected-open-source']),
    'ai-powered-org': ('approvals', ['tickets', 'drive', 'science'],
                       ['beyond-chatbots', 'digital-twins', 'cost-effective-bot-orchestration']),
    'case-studies': ('handoff', ['whatsapp', 'knowledge', 'integrations'],
                     ['general-bots-ai-templates', 'beyond-chatbots', 'cost-effective-bot-orchestration']),
    'essential-resources': ('integrations', ['manual', 'technical', 'issues'],
                            ['basic-for-everyone', 'basic-llm-tools', 'mcp-is-the-new-api']),
    'become-a-partner': ('automations', ['cases', 'hosting', 'integrations'],
                         ['why-pragmatismo-selected-open-source', 'beyond-chatbots', 'cost-effective-bot-orchestration']),
}
REFERENCES = {
    'whatsapp': ('/use-cases/whatsapp-business-assistant/', 'standard.case_whatsapp_business_assistant_title'),
    'knowledge': ('/use-cases/knowledge-assistant/', 'standard.case_knowledge_assistant_title'),
    'technical': ('/technical/', 'standard.docs'),
    'hosting': ('/hosting/', 'standard.partner_cta'),
    'manual': ('https://github.com/generalbots/botbook/tree/main/src', 'resources.core_documentation'),
    'issues': ('https://github.com/generalbots/generalbots/issues', 'standard.issue_tracker'),
    'cases': ('/use-cases/', 'standard.nav_workflows'),
}


IMAGE_STEM = {
    'first': 'guide-launch', 'basic': 'guide-basic', 'science': 'guide-analysis',
    'considering': 'guide-considering', 'customers': 'guide-customers',
    'ai-powered-org': 'guide-ai-powered-org', 'case-studies': 'guide-case-studies',
    'community': 'guide-community', 'become-a-partner': 'guide-become-a-partner',
    'already-using': 'guide-already-using', 'essential-resources': 'guide-essential-resources',
}
PARENT = {child: hub for hub, (_, children, _) in HUBS.items() for child in children}
EXTRA_LINKS = {
    'first': [('/technical/', 'standard.docs')],
    'basic': [('/features/bot-factory/', 'features.bot-factory.label')],
    'science': [('/sheet/', 'nav.apps.sheet')],
    'considering': [('/hosting/', 'standard.partner_cta'), ('/security/', 'security.headline')],
    'ai-powered-org': [('/use-cases/', 'standard.nav_workflows')],
    'case-studies': [('/use-cases/', 'standard.nav_workflows')],
    'customers': [('/use-cases/', 'standard.nav_workflows')],
    'community': [('https://github.com/generalbots', 'resources.github_community')],
    'become-a-partner': [('/hosting/', 'standard.partner_cta')],
    'already-using': [('https://docs.generalbots.org/standard/en/', 'resources.core_documentation')],
    'essential-resources': [('https://docs.generalbots.org/standard/en/', 'resources.core_documentation'),
                            ('https://github.com/generalbots/generalbots/issues', 'standard.issue_tracker'),
                            ('/apps/', 'standard.all_apps')],
}


def parent_of(name):
    if name in GUIDES:
        return GUIDES[name][0].split('/')[0]
    return PARENT.get(name)


def crumbs(name):
    result = [('nav.home', '/'), ('nav.resources', '/resources/')]
    parent = parent_of(name)
    if parent:
        result.append((f'guide.{parent}.title', path(parent)))
    if name in HUBS:
        result[-1] = ('nav.resources', None) if False else result[-1]
        result.append((f'guide.{name}.title', None))
    else:
        result.append((f'guide.{name}.title', None))
    if name in HUBS:
        # Replace the resources link with current page: Home / Resources / Hub
        result = [('nav.home', '/'), ('nav.resources', '/resources/'), (f'guide.{name}.title', None)]
    return result


def long_sections(name):
    base = 'guide.' + name + '.'
    pairs = [(base + f'faq{i}_q', base + f'faq{i}_a') for i in range(1, 5)]
    overview = guide_section('overview', 'guide.common.at_a_glance', inner=glance_html([
        ('guide.common.status', base + 'status'),
        ('guide.common.best_for', base + 'best_for'),
        ('guide.common.prerequisites', base + 'prereq'),
    ]))
    security = guide_section('security', 'guide.common.security', body_keys=[base + 'security'])
    limits = guide_section('operations', 'guide.common.operations', body_keys=[base + 'limits'])
    faq = faq_html(pairs)
    links = [link('/resources/', 'nav.resources'), link('/contact/', 'nav.contact')]
    links.extend(link(href, key) for href, key in EXTRA_LINKS.get(name, []))
    nexts = guide_section('next-steps', 'guide.common.next_steps',
                          inner='<div class="guide-inline-links">' + ''.join(links) + '</div>')
    return overview, '\n    '.join([security, limits, faq, nexts]), pairs



def path(name):
    if name in GUIDES:
        return '/resources/' + GUIDES[name][0] + '/'
    if name in HUBS:
        return '/resources/' + name + '/'
    parent = next(k for k, (_, children, _) in HUBS.items() if name in children)
    return path(parent) + name + '/'


def reference(name):
    if name in REFERENCES:
        return link(*REFERENCES[name])
    if name in GUIDES or name in TOPICS or name in HUBS:
        field = 'label' if name in GUIDES else 'title'
        return link(path(name), f'guide.{name}.{field}')
    return link('/' + name + '/', 'apps.' + name + '.hero_title')


def seat_map():
    # The two rows show group A. Labels and numbers remain readable without the graphics.
    seats = []
    for i in range(12):
        row, col = divmod(i, 6)
        state = 'booked' if i < 8 else 'free'
        seats.append(f'<use x="{col * 50}" y="{row * 50}" width="46" height="46" '
                     f'href="/img/standard/workshop.svg#{state}"></use>')
    return '<svg class="seat-map" viewBox="0 0 296 96" aria-hidden="true">' + ''.join(seats) + '</svg>'


def answer(name):
    if name == 'basic':
        return (label('guide.basic.open', attrs=' data-open') +
                label('guide.basic.full', attrs=' data-full hidden'))
    if name == 'science':
        return '<span data-rate>75%</span>'
    return '12 − <span data-workshop-booked>8</span> = <span data-left>4</span>'


def sample(name, step):
    if name == 'first':
        code = ('./PROD-DEPENDENCIES.sh --check' if step == 1 else
                './botserver list\ncurl -fsS http://localhost:8080/health')
        return f'<pre><code>{code}</code></pre>'
    if step == 2:
        return ''
    if name == 'basic':
        return f'''<pre><code>capacity = 12
booked = <span data-workshop-booked>8</span>
<b>IF</b> booked &gt;= capacity <b>THEN</b>
    <b>TALK</b> "{label('guide.basic.full')}"
<b>ELSE</b>
    <b>TALK</b> "{label('guide.basic.open')}"
<b>END IF</b></code></pre>'''
    return f'''<table aria-labelledby="step-1">
              <thead><tr>{label('guide.science.group', 'th')}{label('guide.science.bookings', 'th')}{label('guide.science.capacity', 'th')}</tr></thead>
              <tbody><tr><th scope="row">A</th><td data-workshop-booked>8</td><td>12</td></tr>
                <tr><th scope="row">B</th><td>4</td><td>4</td></tr></tbody>
            </table>
            <pre><code>=SUM(B2:B3)/SUM(C2:C3)</code></pre>'''


def workshop(name, source):
    base = 'guide.' + name + '.'
    result_key = 'guide.science.rate' if name == 'science' else 'guide.check'
    more = link('/hosting/', 'standard.partner_cta') if name == 'first' else ''
    steps = []
    for i in (1, 2):
        steps.append(f'''<section aria-labelledby="step-{i}">
          {label(base + 'step' + str(i), 'h3', f' id="step-{i}"')}
          {label(base + 'explain' + str(i), 'p')}
          {sample(name, i)}
        </section>''')
    options = ''.join(f'<label><input type="radio" name="seats" value="{n}"{" checked" if n == 8 else ""}>'
                      f'<span>{n}</span></label>' for n in (8, 11, 12))
    return f'''    <section id="exercise" class="st-container" aria-labelledby="question" data-guide="{name}">
      <div class="st-section-head">
        {label(base + 'question', 'h2', ' id="question"')}
        {label(base + 'action', 'p')}
      </div>
      <div class="workbench">
        <div class="seat-panel">
          <fieldset hidden>
            {label('guide.booked', 'legend')}
            <div class="counts">{options}</div>
          </fieldset>
          {seat_map()}
          <div role="status" aria-atomic="true">
            <div>{label('guide.booked')} <b data-workshop-booked>8</b></div>
            <div>{label('guide.free')} <b data-left>4</b></div>
            <div class="result">{label(result_key)} <strong>{answer(name)}</strong></div>
          </div>
          {label('guide.lab', 'small')}
        </div>
        <div class="lesson">
          {steps[0]}
          {steps[1]}
          <div class="st-source-links">
            {link(source, base + 'source')}
            {more}
            {link('/contact/', 'nav.contact')}
          </div>
        </div>
      </div>
    </section>'''


def overview(name, children):
    blocks = []
    for i, child in enumerate(children, 1):
        if name in HUBS:
            heading = f'guide.{child}.title'
            text = f'guide.{child}.intro'
        else:
            heading = f'guide.{name}.h{i}'
            text = f'guide.{name}.p{i}'
        action = '' if name in HUBS else reference(child)
        content = f'''<span class="number" aria-hidden="true">{i:02}</span>
          {label(heading, 'h2')}
          {label(text, 'p')}
          {action}'''
        if name in HUBS:
            blocks.append(f'<a class="topic" href="{path(child)}">{content}<span aria-hidden="true">→</span></a>')
        else:
            blocks.append(f'<section class="topic">{content}</section>')
    return '<div class="st-container topics">' + '\n        '.join(blocks) + '</div>'


def render(name):
    base = 'guide.' + name + '.'
    script = ''
    overview_section, closing, pairs = long_sections(name)
    if name in GUIDES:
        _, photo_name, source, posts = GUIDES[name]
        photo = cover(IMAGE_STEM[name], base + 'alt')
        buttons = (link('#exercise', 'guide.exercise', 'st-button st-button-primary') + '\n            ' +
                   link(source, base + 'source', 'st-button st-button-outline'))
        body = workshop(name, source)
        script = f'<script defer src="{EXAMPLE}?v={VERSION}"></script>'
        related = [g for g in GUIDES if g != name]
    else:
        app, children, posts = (HUBS if name in HUBS else TOPICS)[name]
        photo = cover(IMAGE_STEM[name], base + 'alt')
        buttons = (link(path('first'), 'guide.first.label', 'st-button st-button-primary') + '\n            ' +
                   link('/contact/', 'nav.contact', 'st-button st-button-outline'))
        body = overview(name, children)
        related = [g for g in GUIDES if g != name] if name in TOPICS else [g for g in HUBS if g != name]
    content = overview_section + '\n    ' + body + '\n    ' + closing
    bcs = crumbs(name)
    return layout(base=base, route=path(name), photo=photo, content=content, buttons=buttons,
                  posts=posts, related=[reference(g) for g in related], collection=name in HUBS,
                  script=script, extra_class=' long-guide', breadcrumbs=bcs,
                  extra_schema=[breadcrumb_schema(bcs, path(name)), faq_schema(pairs)])


if __name__ == '__main__':
    for guide in (*GUIDES, *HUBS, *TOPICS):
        write_page(path(guide), render(guide))
