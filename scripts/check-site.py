#!/usr/bin/env python3
# /// script
# dependencies = ["lxml>=5"]
# ///
"""Check internal pages, assets, SVG symbols, metadata, language editions and sitemap."""
import json
import re
from collections import Counter
from hashlib import sha256
from pathlib import Path
from urllib.parse import parse_qs, unquote, urljoin, urlsplit

from lxml import etree, html

ROOT = Path(__file__).resolve().parents[1]
HOST = 'standard.generalbots.org'
GUIDE_DIRECTORIES = ('/features/', '/integrations/channels/', '/integrations/enterprise/', '/integrations/team-work/')


def check_downloads(doc, route, errors):
    # Keep architecture identifiers searchable in every language, including Latin x in x64.
    platforms = {
        'linux_title': 'Linux x86_64', 'req_os_t': 'Linux x86_64',
        'windows_title': 'Windows x64', 'req_win_t': 'Windows x64', 'macos_title': 'macOS arm64',
    }
    for suffix, name in platforms.items():
        key = 'downloads.' + suffix
        if doc.xpath(f'//*[@data-i18n="{key}"]/text()') != [name]:
            errors.append(f'{route} {key} should be {name}')
    assets = {}
    for row in doc.xpath('//*[@id="dl-static-fallback"]//tr[@data-bytes]'):
        url = row.xpath('string(.//a/@href)')
        digest = row.xpath('string(.//code[@class="dl-sha"])').strip()
        if not url or url in assets or not re.fullmatch(r'[0-9a-f]{64}', digest):
            errors.append(f'{route} invalid release entry for {url}')
        assets[url] = digest
    for suffix in ('.apk', '.aab', '.ipa', '/SHA256SUMS-mobile'):
        if not any(url.endswith(suffix) for url in assets):
            errors.append(f'{route} missing mobile release file ending in {suffix}')
    for platform in ('linux', 'windows'):
        url = doc.xpath(f'string(//*[@id="dl-{platform}-url"])')
        digest = doc.xpath(f'string(//*[@id="dl-{platform}-sha"])')
        if assets.get(url) != digest:
            errors.append(f'{route} {platform} installer differs from the release catalog')
    for command in ('linux', 'windows', 'verify', 'pinned'):
        if not doc.xpath(f'//button[@data-copy-target="cmd-{command}"][normalize-space(@aria-label)][@data-i18n-attr]'):
            errors.append(f'{route} missing localized copy button for {command}')


def check_demo(doc, route, errors):
    strings = json.loads((ROOT / 'lang' / (doc.get('lang') + '.json')).read_text())
    links = doc.xpath('//a[@data-demo-draft]/@href')
    questions = doc.xpath('//*[@aria-labelledby="brief-title"]//li/text()')
    if len(links) != 1 or len(questions) != 3:
        errors.append(f'{route} requires a demo draft and three visible questions')
        return
    draft = urlsplit(links[0])
    expected = {'subject': [strings['contact.subject']], 'body': ['\r\n\r\n'.join(questions)]}
    if (draft.scheme != 'mailto' or draft.path != 'info@pragmatismo.com.br'
            or parse_qs(draft.query, keep_blank_values=True) != expected):
        errors.append(f'{route} demo draft differs from the localized brief')


def check_guide(doc, route, errors):
    if len(doc.xpath('//link[@data-static-locale]')) != 10:
        errors.append(f'{route} needs static language editions')
    for photo in doc.xpath('//main//img[@class="st-case-photo"]'):
        if (doc.xpath('//meta[@property="og:image"]/@content') != ['https://' + HOST + photo.get('src', '')]
                or doc.xpath('//meta[@property="og:image:alt"]/@content') != [photo.get('alt')]):
            errors.append(f'{route} cover differs from its social image or alt text')
    directory = next((path for path in GUIDE_DIRECTORIES if path in route), None)
    if directory and route.endswith(directory):
        # Every guide should be reachable exactly once from its local edition.
        expected = sorted(route + path.parent.name + '/' for path in (ROOT / directory.strip('/')).glob('*/index.html'))
        if sorted(doc.xpath('//main//a[@class="topic"]/@href')) != expected:
            errors.append(f'{route} directory is incomplete or links to another edition')
    elif directory or route.endswith('/general-bots/llm/'):
        if directory == '/features/':
            sample = 'code[normalize-space()]'
        elif directory == '/integrations/enterprise/':
            sample = ('table[caption[@data-i18n and normalize-space()] and count(thead/tr/th[@scope="col" '
                      'and @data-i18n]) = 2 and count(tbody/tr[th[@scope="row" and normalize-space()] '
                      'and td[normalize-space()]]) = 2]')
        elif directory in ('/integrations/channels/', '/integrations/team-work/'):
            sample = 'figure[figcaption[@data-i18n and normalize-space()] and blockquote[@data-i18n and normalize-space()]]'
            if directory == '/integrations/team-work/':
                lesson = '//*[@id="example"]//div[@class="lesson"]'
                if (not doc.xpath(lesson + '/' + sample) or not doc.xpath(lesson + '/details/' + sample)):
                    errors.append(f'{route} needs both the original message and the suggested team update')
        else:
            sample = 'table[caption[@data-i18n] and count(tbody/tr) = 2]'
            if doc.xpath('//*[@id="example"]//tbody/tr/td/text()') != ['1', '4', '2', '1']:
                errors.append(f'{route} example rates differ from the translated cost comparison')
        if (len(doc.xpath('//ol[@class="feature-flow"]/li[svg/use and span[@data-i18n and normalize-space()]]')) != 3
                or not doc.xpath('//*[@id="example"]//details[summary/span[@data-i18n] and p[@data-i18n and normalize-space()]]')
                or not doc.xpath('//*[@id="example"]//' + sample)):
            errors.append(f'{route} needs three illustrated steps and a localized example with an answer')
    if not doc.xpath('//*[@data-guide]'):
        return
    version = sha256((ROOT / 'js/workshop.js').read_bytes()).hexdigest()[:12]
    if doc.xpath('//script[starts-with(@src,"/js/workshop.js")]/@src') != ['/js/workshop.js?v=' + version]:
        errors.append(f'{route} has a stale workshop script, rebuild the learning guides')
    if (doc.xpath('//*[@data-guide]//*[@data-count]')
            or len(doc.xpath('//svg[@class="seat-map"]/use')) != 12
            or len(doc.xpath('//svg[@class="seat-map"]/use[contains(@href,"#booked")]')) != 8
            or doc.xpath('//input[@name="seats" and @checked]/@value') != ['8']
            or not doc.xpath('//*[@role="status"]//strong[normalize-space()]')):
        errors.append(f'{route} has an inconsistent initial workshop example')


def check_long_guide(doc, route, errors):
    """Shared assertions for rebuilt long-form guides."""
    if not doc.xpath('//body[contains(concat(" ", normalize-space(@class), " "), " long-guide ")]'):
        return
    nav_items = doc.xpath('//nav[contains(@class,"guide-breadcrumb")]/*[not(@aria-hidden)]')
    if len(nav_items) < 2:
        errors.append(f'{route} needs a visible breadcrumb')
    schemas = []
    for node in doc.xpath('//script[@type="application/ld+json"]'):
        try:
            schemas.append(json.loads(node.text))
        except (TypeError, ValueError):
            continue
    breadcrumb = next((item for item in schemas if isinstance(item, dict) and item.get('@type') == 'BreadcrumbList'), None)
    if breadcrumb:
        entries = breadcrumb.get('itemListElement', [])
        if len(entries) != len(nav_items):
            errors.append(f'{route} breadcrumb schema differs from visible breadcrumb')
        else:
            for entry, item in zip(entries, nav_items):
                if ' '.join(entry.get('name', '').split()) != ' '.join(item.text_content().split()):
                    errors.append(f'{route} breadcrumb schema name differs from visible breadcrumb')
    elif nav_items:
        errors.append(f'{route} breadcrumb is missing BreadcrumbList schema')
    details = doc.xpath('//*[@data-faq-list]//details')
    faq = next((item for item in schemas if isinstance(item, dict) and item.get('@type') == 'FAQPage'), None)
    if details:
        if not faq:
            errors.append(f'{route} FAQ is missing FAQPage schema')
        else:
            entities = faq.get('mainEntity', [])
            if len(entities) != len(details):
                errors.append(f'{route} FAQPage entity count differs from visible FAQ')
            else:
                for entity, detail in zip(entities, details):
                    q = detail.xpath('./summary')
                    a = detail.xpath('./p')
                    if not q or ' '.join(entity.get('name', '').split()) != ' '.join(q[0].text_content().split()):
                        errors.append(f'{route} FAQPage question differs from visible FAQ')
                    if not a or ' '.join(entity.get('acceptedAnswer', {}).get('text', '').split()) != ' '.join(a[0].text_content().split()):
                        errors.append(f'{route} FAQPage answer differs from visible FAQ')
    elif faq:
        errors.append(f'{route} FAQPage schema has no visible FAQ')
    for section in doc.xpath('//main//section[contains(@class,"guide-section")]'):
        if not section.get('id') or not section.xpath('./h2'):
            errors.append(f'{route} guide section needs an id and h2')
    for image in doc.xpath('//main//img[not(@alt)]'):
        errors.append(f'{route} has an image without alt')
    for image in doc.xpath('//main//img[not(@width) or not(@height)]'):
        errors.append(f'{route} has an image without width/height')


def check_redirect(doc, route, errors, redirect_routes):
    nodes = doc.xpath('//meta[@http-equiv="refresh"]/@content')
    if not nodes:
        return
    match = re.match(r'^0;\s*url=(.+)$', nodes[0].strip(), re.I)
    if not match:
        errors.append(f'{route} has a malformed meta refresh target')
        return
    target = match.group(1).strip()
    canonical = doc.xpath('//link[@rel="canonical"]/@href')
    if not canonical:
        errors.append(f'{route} redirect needs a canonical target')
    if re.search(r'github\.com/[^/]+/[^/]+/(?:blob|tree)/[0-9a-f]{7,}', target):
        errors.append(f'{route} redirects to a pinned-commit GitHub source URL')
    if target.startswith('/'):
        expected = 'https://' + HOST + target
    else:
        parts = urlsplit(target)
        expected = target
        if parts.hostname == HOST:
            expected = 'https://' + HOST + parts.path
        elif parts.hostname != HOST:
            if route == '/pricing/':
                errors.append(f'{route} must redirect to the Standard hosting page')
            if not parts.scheme.startswith('http'):
                errors.append(f'{route} redirect target is not a web URL')
    if canonical:
        canon = canonical[0]
        if canon.startswith('/'):
            canon = 'https://' + HOST + canon
        if canon != expected:
            errors.append(f'{route} redirect canonical differs from its target')
    if target.startswith('/'):
        target_file = ROOT / target.lstrip('/') / 'index.html'
        if not target_file.is_file():
            errors.append(f'{route} redirects to missing internal route {target}')
        elif target.strip('/') in redirect_routes:
            errors.append(f'{route} redirects to another redirect stub')
    if route != '/pricing/' and route not in ('/banking/','/minutes/','/templates/','/plan/','/vision/','/events/') and not target.startswith('https://features.generalbots.org/apps/'):
        # legacy app redirects either use a live feature page or a Standard route
        pass
    if route == '/pricing/' and target != '/hosting/':
        errors.append(f'{route} should redirect to /hosting/')


def check():
    known_ids = {}
    references = []
    alternates = {}
    edition_links = []
    runtime_keys = set()
    inline_links = {}
    localized_attributes = {}
    localized_text = {}
    guide_photos = {}
    indexed = set()
    errors = []
    locales = {p.stem: json.loads(p.read_text())['common.og_locale'] for p in (ROOT / 'lang').glob('*.json')}
    for catalog in (ROOT / 'lang').rglob('*.json'):
        # Duplicated zero-width spaces in imported translations break phrase searches.
        for key, value in json.loads(catalog.read_text()).items():
            if isinstance(value, str) and '\u200b\u200b' in value:
                errors.append(f'{catalog.relative_to(ROOT)} has repeated zero-width spaces in {key}')
    files = sorted(ROOT.rglob('index.html')) + [ROOT / '404.html', *ROOT.glob('partials/*.html')]
    redirect_routes = set()
    for file in files:
        if file.name != 'index.html':
            continue
        probe = html.fromstring(file.read_text())
        if probe.xpath('//meta[@http-equiv="refresh"]'):
            redirect_routes.add('/' + file.relative_to(ROOT).as_posix().removesuffix('index.html').strip('/') + '/' if file.relative_to(ROOT).as_posix() != 'index.html' else '/')
    for file in files:
        route = '/' + file.relative_to(ROOT).as_posix().removesuffix('index.html')
        doc = html.fromstring(file.read_text())
        ids = doc.xpath('//*[@id]/@id')
        known_ids[file] = set(ids) | set(doc.xpath('//a[@name]/@name'))
        if len(ids) != len(set(ids)):
            errors.append(f'{route} has duplicate IDs')
        # Multiple images are valid, but a preview should have one title and description.
        for prop, count in Counter(doc.xpath('//head/meta/@property')).items():
            if count > 1 and prop in ('og:title', 'og:description', 'og:type', 'og:locale', 'og:url'):
                errors.append(f'{route} has duplicate {prop} metadata')
        for tag in doc.iter():
            if not isinstance(tag.tag, str):
                continue
            for attr in ('data-i18n', 'data-i18n-html'):
                if tag.get(attr):
                    runtime_keys.add(tag.get(attr))
            for binding in tag.get('data-i18n-attr', '').split(','):
                if binding:
                    runtime_keys.add(binding.partition(':')[2].strip())
            for attr in ('aria-labelledby', 'aria-describedby', 'aria-controls'):
                for target in tag.get(attr, '').split():
                    if target not in known_ids[file]:
                        errors.append(f'{route} {attr} refers to missing ID {target}')
            for attr in ('href', 'src', 'hx-get'):
                if not tag.get(attr) or (tag.tag == 'link' and tag.get('rel') in ('canonical','alternate')):
                    continue
                if re.match(r'https://github\.com/generalbots/generalbots/(?:blob|tree)/main/botbook/', tag.get(attr)):
                    errors.append(f'{route} refers to BotBook in the old repository')
                references.append((file, tag.get(attr)))
            if tag.get('srcset', '').startswith('/'):
                for candidate in tag.get('srcset').split(','):
                    references.append((file, candidate.strip().split()[0]))
            if tag.tag == 'meta' and tag.get('property') == 'og:image':
                references.append((file, tag.get('content', '')))
            for css_url in re.findall(r'url\(["\']?(/[^)"\']+)', tag.get('style','')):
                references.append((file, css_url))
        if '/partials/' in route:
            for a in doc.xpath('//a[starts-with(@href, "/")]'):
                edition_links.append((route, None, a.get('href'), a.get('data-edition-link')))
            continue
        for link in doc.xpath('//a[@target="_blank"]'):
            if not {'noopener', 'noreferrer'}.intersection(link.get('rel', '').split()):
                errors.append(f'{route} needs opener isolation on {link.get("href")}')
        for card in doc.xpath('//a[@class="related-post-card"]'):
            href = card.get('href', '')
            key = 'standard.article_' + href.rstrip('/').split('/')[-1].replace('-', '_')
            base_href = re.sub(r'^/intl/[^/]+/', '/', href)
            if (card.get('data-edition-link') != base_href
                    or card.xpath('./h3/@data-i18n') != [key + '_title']
                    or card.xpath('./p/@data-i18n') != [key + '_subtitle']):
                errors.append(f'{route} related reading does not match {href}')
        canonical = doc.xpath('//link[@rel="canonical"]/@href')
        if len(canonical) != 1:
            errors.append(f'{route} requires one canonical URL')
        check_redirect(doc, route, errors, redirect_routes)
        if doc.xpath('//meta[@http-equiv="refresh"]'):
            continue
        if file.name == 'index.html' and not doc.xpath('//meta[contains(@content,"noindex")]'):
            if canonical != ['https://' + HOST + route] or doc.xpath('//meta[@property="og:url"]/@content') != canonical:
                errors.append(f'{route} must use the Standard URL for indexing and link previews')
        if not doc.xpath('//link[@data-static-locale]'):
            # Pages translated in the browser must update their previews with the tab title.
            for field, selector in [('title', '//title'), ('description', '//meta[@name="description"]')]:
                keys = doc.xpath(selector + '/@data-i18n')
                if not keys or keys != doc.xpath(f'//meta[@property="og:{field}"]/@data-i18n'):
                    errors.append(f'{route} requires matching translation keys for {field} and og:{field}')
        if route.endswith('/downloads/'):
            check_downloads(doc, route, errors)
        guide = any(section in route for section in (*GUIDE_DIRECTORIES, '/resources/', '/general-bots/llm/'))
        if guide:
            check_guide(doc, route, errors)
        check_long_guide(doc, route, errors)
        for element in ('//title', '//main', '//h1', '//meta[@name="description"]'):
            if len(doc.xpath(element)) != 1:
                errors.append(f'{route} requires one {element}')
        cards = doc.xpath('//a[@data-app]')
        directory_schema = None
        for node in doc.xpath('//script[@type="application/ld+json"]'):
            try:
                schema = json.loads(node.text)
            except (ValueError, TypeError):
                errors.append(f'{route} has invalid JSON-LD')
                continue
            editorial = route.endswith(('/downloads/', '/hosting/', '/technical/', '/contact/', '/terms/', '/privacy/',
                                        '/security/', '/lite/', '/investors/', '/general-bots/', '/general-bots/open-source/',
                                        '/integrations/finance/')) or '/integrations/virtual-assistants/' in route or guide
            if isinstance(schema, dict) and (schema.get('@type') == 'Blog' or
                    (editorial and schema.get('@type') in ('WebPage', 'ContactPage', 'CollectionPage', 'TechArticle'))):
                if schema.get('name') != doc.findtext('.//title'):
                    errors.append(f'{route} structured name differs from the localized page title')
                if editorial and (schema.get('inLanguage') != doc.get('lang')
                        or [schema.get('url')] != canonical
                        or [schema.get('description')] != doc.xpath('//meta[@name="description"]/@content')):
                    errors.append(f'{route} structured metadata does not match the page')
            if isinstance(schema, dict) and schema.get('@type') == 'CollectionPage':
                directory_schema = schema
            if isinstance(schema, dict) and schema.get('@type') == 'BlogPosting':
                photo = doc.xpath('//main/article/header/img[normalize-space(@alt)]/@src')
                share = doc.xpath('//meta[@property="og:image"]/@content')
                if len(photo) != 1 or share != ['https://' + HOST + photo[0]] or share != [schema.get('image')]:
                    errors.append(f'{route} needs an accessible cover matching its sharing metadata')
        if cards and len(canonical) == 1:
            data = directory_schema or {}
            listing = data.get('mainEntity', {})
            expected = [
                {'@type': 'ListItem', 'position': index, 'name': card.findtext('strong'),
                 'url': urljoin(canonical[0], card.get('href'))}
                for index, card in enumerate(cards, 1)
            ]
            if (data.get('name') != doc.findtext('.//title') or data.get('url') != canonical[0]
                    or data.get('inLanguage') != doc.get('lang')
                    or data.get('description') != doc.xpath('string(//meta[@name="description"]/@content)')
                    or not isinstance(listing, dict) or listing.get('@type') != 'ItemList'
                    or listing.get('numberOfItems') != len(cards)
                    or listing.get('itemListElement') != expected):
                errors.append(f'{route} structured data differs from the localized directory')
            for panel in doc.xpath('//details[@data-compare]'):
                for link in panel.xpath('.//a'):
                    product = link.findtext('strong')
                    if not any(c.findtext('strong') == product and c.get('href') == link.get('href') for c in cards):
                        errors.append(f'{route} comparison has the wrong destination for {product}')
        if canonical == ['https://' + HOST + route] and not doc.xpath('//meta[contains(@content,"noindex")]'):
            indexed.add(canonical[0])
        pairs = doc.xpath('//link[@data-static-locale]')
        if pairs:
            if doc.xpath('//meta[@property="og:locale"]/@content') != [locales.get(doc.get('lang'))]:
                errors.append(f'{route} social preview language does not match the page')
            if route.endswith('/contact/'):
                check_demo(doc, route, errors)
            if route.endswith('/resources/'):
                if 'BASIC' not in doc.xpath('string(//*[@data-i18n="guide.basic.label"])'):
                    errors.append(f'{route} must preserve the BASIC language name')
                if len(doc.xpath('//*[@id="example"]//li[.//use and .//strong[normalize-space()]]')) != 3:
                    errors.append(f'{route} has an incomplete order review example')
            for href in doc.xpath('//main//a[starts-with(@href, "/")]/@href'):
                edition_links.append((route, doc.get('lang'), href, None))
            # A key can exist in every catalog while a generated page still shows old copy.
            for node in doc.xpath('//*[@data-i18n and not(*)]'):
                key = node.get('data-i18n')
                attr = {'meta': 'content', 'input': 'placeholder', 'textarea': 'placeholder', 'img': 'alt'}.get(node.tag)
                actual = node.get(attr, '') if attr else node.text_content()
                if 'data-template' in node.attrib:
                    total = str(len(doc.xpath('//*[@data-capability]')))
                    template = node.get('data-template')
                    if actual != template.replace('%shown%', total).replace('%total%', total):
                        errors.append(f'{route} incorrect initial count for {key}')
                    actual = template
                localized_text.setdefault(doc.get('lang'), []).append((route, key, actual))
            for node in doc.xpath('//*[@data-i18n-attr]'):
                for pair in node.get('data-i18n-attr').split(','):
                    attribute, key = pair.split(':', 1)
                    if not node.get(attribute, '').strip():
                        errors.append(f'{route} has an empty {attribute} ({key})')
                    localized_attributes.setdefault(doc.get('lang'), []).append((route, key, attribute, node.get(attribute)))
                    # Some blog covers share the app guide's translated photo description.
                    if attribute == 'alt' and re.fullmatch(r'apppages\.\w+\.photo_alt', key):
                        src = node.get('src')
                        if guide_photos.setdefault(key, src) != src:
                            errors.append(f'{route} uses {key} for a different photo ({src})')
            for node in doc.xpath('//*[@data-i18n-html]'):
                key = node.get('data-i18n-html')
                inline_links[route, key] = sorted(node.xpath('.//a/@href'))
            for heading in doc.xpath('//title | //main//h1 | //main//h2 | //main//h3'):
                if not heading.text_content().strip().strip('|'):
                    errors.append(f'{route} has an empty {heading.tag} ({heading.get("data-i18n", "unkeyed")})')
            if doc.findtext('.//title', '').strip().startswith('|'):
                errors.append(f'{route} title lacks a page name before the brand')
            targets = {a.get('hreflang'): a.get('href') for a in pairs}
            alternates[route] = targets
            if len(targets) != 10 or [targets.get(doc.get('lang'))] != canonical:
                errors.append(f'{route} has incomplete language alternatives')
        for fig in doc.xpath('//figure[contains(@class,"workflow-figure")]'):
            if not fig.xpath('figcaption[normalize-space()]') or len(fig.xpath('ol/li[span[normalize-space()]]')) != 3:
                errors.append(f'{route} has an incomplete diagram')
    for css in ROOT.glob('css/*.css'):
        for match in re.finditer(r"""url\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)]+))\s*\)""", css.read_text()):
            references.append((css, next(value for value in match.groups() if value is not None)))
    for file, ref in references:
        url = urlsplit(ref)
        if url.scheme not in ('', 'http', 'https') or (url.netloc and url.hostname != HOST):
            continue
        path = unquote(url.path)
        target = ((ROOT / path.lstrip('/') if path.startswith('/') else file.parent / path) if path else file).resolve()
        if target.is_dir():
            target /= 'index.html'
        if not target.is_file():
            errors.append(f'{file.relative_to(ROOT)} links to missing {ref}')
        elif url.fragment:
            if target.suffix == '.svg' and target not in known_ids:
                known_ids[target] = set(etree.parse(str(target)).xpath('//*[@id]/@id'))
            if target in known_ids and unquote(url.fragment) not in known_ids[target]:
                errors.append(f'{file.relative_to(ROOT)} links to missing fragment {ref}')
    for file, ref in references:
        if file.name != 'index.html':
            continue
        probe = html.fromstring(file.read_text())
        if probe.xpath('//meta[@http-equiv="refresh"]'):
            continue
        parts = urlsplit(ref)
        if parts.netloc and parts.netloc != HOST:
            continue
        path = parts.path
        if not path.startswith('/'):
            continue
        route = '/' + file.relative_to(ROOT).as_posix().removesuffix('index.html').strip('/') + '/' if file.relative_to(ROOT).as_posix() != 'index.html' else '/'
        if route.startswith('/intl/'):
            path = re.sub(r'^/intl/[^/]+', '', path) or '/'
        if path in redirect_routes and route != path:
            errors.append(f'{route} links to redirect route {path}; use the final destination')
    for route, targets in alternates.items():
        for url in targets.values():
            if alternates.get(urlsplit(url).path) != targets:
                errors.append(f'{route} has a non-reciprocal language link to {url}')
    # A link can resolve successfully while silently switching languages.
    for route, lang, href, template in edition_links:
        path = urlsplit(href).path
        if path not in alternates:
            continue
        if lang is None:
            if template != href:
                errors.append(f'{route} needs data-edition-link="{href}" for localized navigation')
        elif alternates[path].get(lang) != 'https://' + HOST + path:
            errors.append(f'{route} links to another language at {href}')
    # A dropped link in a translated paragraph cannot be caught by a broken-link check.
    for (route, key), links in inline_links.items():
        if route.startswith('/intl/'):
            continue
        for lang, url in alternates[route].items():
            translated = urlsplit(url).path
            expected = []
            for link in links:
                parts = urlsplit(link)
                if not parts.netloc and parts.path in alternates:
                    path = urlsplit(alternates[parts.path][lang]).path
                    link = parts._replace(path=path).geturl()
                expected.append(link)
            if inline_links.get((translated, key)) != sorted(expected):
                errors.append(f'{translated} changed or lost a translated link in {key}')
    for lang in alternates['/']:
        shared = json.loads((ROOT / 'lang/shared' / (lang + '.json')).read_text())
        strings = json.loads((ROOT / 'lang' / (lang + '.json')).read_text())
        for key in sorted(runtime_keys):
            if not strings.get(key, '').strip():
                errors.append(f'{lang} missing or empty translation for {key}')
            elif re.search(r'roGeneral Bots|General Botss', strings[key]):
                errors.append(f'{lang} malformed General Bots name in {key}')
        for route, key, value in localized_text.get(lang, []):
            if value.split() != strings.get(key, '').split():
                errors.append(f'{route} rendered text does not match {key}')
        for route, key, attribute, value in localized_attributes.get(lang, []):
            if value != strings.get(key):
                errors.append(f'{route} {attribute} does not match {key}')
        if not all(strings.get(key) == value for key, value in shared.items()):
            errors.append(f'{lang} shared translations are stale, run build-localized-pages.py')
        if 'Standard' not in shared.get('standard.download_cta', ''):
            errors.append(f'{lang} download link must keep the Standard product name')
        if 'General Bots Standard' not in strings.get('error.404_title', ''):
            errors.append(f'{lang} error page must keep the Standard product name')
    sitemap = etree.parse(str(ROOT / 'sitemap.xml')).xpath('//*[local-name()="loc"]/text()')
    if indexed != set(sitemap) or len(sitemap) != len(set(sitemap)):
        errors.append('Sitemap entries must equal the set of unique indexable Standard canonical URLs')
    for reason, count in Counter(errors).items():
        print(f'{reason} ({count})')
    print(f'{len(files)} HTML files, {len(references)} references, {len(indexed)} sitemap URLs, {len(errors)} errors')
    return bool(errors)


if __name__ == '__main__':
    raise SystemExit(check())
