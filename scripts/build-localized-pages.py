#!/usr/bin/env python3
# /// script
# dependencies = ["lxml>=5"]
# ///
"""After building the English pages, render their language editions and sitemap.
Run with python3 scripts/build-localized-pages.py or uv run scripts/build-localized-pages.py.
"""
import json
import re
from copy import deepcopy
from pathlib import Path
from urllib.parse import quote, urlencode, urljoin, urlsplit, urlunsplit
from xml.etree import ElementTree as XML

from lxml import etree, html

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://standard.generalbots.org'
LANGUAGES = ('en', 'pt', 'es', 'fr', 'de', 'ja', 'zh-cn', 'it', 'ko', 'ru')
REGIONS = {'en': 'en_US', 'pt': 'pt_BR', 'es': 'es_ES', 'fr': 'fr_FR', 'de': 'de_DE',
           'ja': 'ja_JP', 'zh-cn': 'zh_CN', 'it': 'it_IT', 'ko': 'ko_KR', 'ru': 'ru_RU'}


def catalog(file):
    return json.loads(file.read_text())


def localized(route, lang):
    return route if lang == 'en' else '/intl/' + lang + route


def demo_link(strings):
    questions = [strings['contact.' + key] for key in ('request', 'tools', 'result')]
    query = urlencode({'subject': strings['contact.subject'], 'body': '\r\n\r\n'.join(questions)}, quote_via=quote)
    return 'mailto:info@pragmatismo.com.br?' + query


def build_shared_catalogs(catalogs):
    # Static editions already contain translated page copy. Only the injected
    # header, footer and live directory counter need a dictionary at runtime.
    keys = {'standard.catalog_count'}
    for file in (ROOT / 'partials').glob('*.html'):
        doc = html.fromstring(file.read_text())
        keys.update(doc.xpath('//@data-i18n | //@data-i18n-html'))
        for spec in doc.xpath('//@data-i18n-attr'):
            keys.update(pair.split(':', 1)[1] for pair in spec.split(','))
    destination = ROOT / 'lang/shared'
    destination.mkdir(exist_ok=True)
    for lang, strings in catalogs.items():
        subset = {key: strings[key] for key in sorted(keys)}
        (destination / (lang + '.json')).write_text(json.dumps(subset, ensure_ascii=False, indent=2) + '\n')


def replace_content(node, value, markup=False):
    for child in list(node):
        node.remove(child)
    if markup:
        fragment = html.fragment_fromstring(value, create_parent='div')
        # Rich text comes from translation catalogs. Keep it out of executable contexts.
        for element in fragment.iterdescendants():
            if element.tag == 'a' and set(element.attrib) == {'href'}:
                href = element.get('href')
                if re.fullmatch(r'/(?!/)[^\s\\\x00-\x1f]*', href):
                    continue
            if element.tag not in ('h2', 'p', 'strong', 'br') or element.attrib:
                raise ValueError(f'Unsupported markup in translation for {node.get("data-i18n-html", "article")}')
        node.text = fragment.text
        node.extend(fragment)
    else:
        node.text = value


def translate(document, strings):
    for node in document.xpath('//*[@data-i18n or @data-i18n-html or @data-i18n-attr]'):
        key = node.get('data-i18n')
        if key:
            value = strings[key]
            attribute = {'meta': 'content', 'input': 'placeholder', 'textarea': 'placeholder', 'img': 'alt'}.get(node.tag)
            if attribute:
                node.set(attribute, value)
            elif 'data-template' in node.attrib:
                node.set('data-template', value)
                count = str(len(document.xpath('//*[@data-capability]')))
                replace_content(node, value.replace('%shown%', count).replace('%total%', count))
            else:
                replace_content(node, value)
        if node.get('data-i18n-html'):
            replace_content(node, strings[node.get('data-i18n-html')], markup=True)
        for pair in filter(None, node.get('data-i18n-attr', '').split(',')):
            attribute, key = pair.split(':', 1)
            if attribute not in ('alt', 'aria-label', 'title', 'placeholder', 'data-fallback', 'data-success', 'data-aliases'):
                raise ValueError(f'Unsupported translation attribute {attribute}')
            node.set(attribute, strings[key])
    # The product name and app names in these fallback navigation links are shared.
    for a in document.xpath('//nav[contains(@class,"st-header-fallback")]//a[not(@data-i18n)]'):
        label = {'/use-cases/': 'standard.nav_workflows', '/apps/': 'nav.apps'}.get(a.get('href'))
        if label:
            replace_content(a, strings[label])


def render(original, route, lang, strings, routes):
    doc = deepcopy(original)
    doc.set('lang', lang)
    doc.set('data-page-language', lang)
    translate(doc, strings)
    url = SITE + localized(route, lang)
    doc.xpath('//link[@rel="canonical"]')[0].set('href', url)
    for node in doc.xpath('//meta[@property="og:url"]'):
        node.set('content', url)
    for node in doc.xpath('//meta[@property="og:locale"]'):
        node.set('content', REGIONS[lang])
    for prop, fallback in [('title', doc.findtext('.//title')), ('description', doc.xpath('//meta[@name="description"]/@content')[0])]:
        for node in doc.xpath('//meta[@property=$prop]', prop='og:' + prop):
            node.set('content', fallback)
    title = ' '.join(doc.xpath('//h1')[0].text_content().split())
    for node in doc.xpath('//*[@data-blog-body]'):
        article = catalog(ROOT / 'lang/blog' / node.get('data-blog-slug') / (lang + '.json'))
        replace_content(node, article['body'], markup=True)
        node.set('lang', lang)
        node.set('data-loaded-lang', lang)
    for node in doc.xpath('//a[starts-with(@href,"/")]'):
        parts = urlsplit(node.get('href'))
        if parts.path in routes and not parts.netloc:
            node.set('href', urlunsplit(('', '', localized(parts.path, lang), parts.query, parts.fragment)))
    for node in doc.xpath('//a[@data-demo-draft]'):
        node.set('href', demo_link(strings))
    for node in doc.xpath('//script[@type="application/ld+json"]'):
        schema = json.loads(node.text)
        kind = schema.get('@type')
        if kind == 'BreadcrumbList':
            names = doc.xpath('//nav[contains(@class,"st-breadcrumb")]/*[not(@aria-hidden)]')
            for entry, label in zip(schema['itemListElement'], names):
                entry['name'] = ' '.join(label.text_content().split())
                target = urlsplit(entry['item']).path
                if target in routes:
                    entry['item'] = SITE + localized(target, lang)
        elif kind == 'FAQPage':
            for entity, detail in zip(schema.get('mainEntity', []), doc.xpath('//*[@data-faq-list]//details'), strict=False):
                question = detail.xpath('./summary')
                answer = detail.xpath('./p')
                if question:
                    entity['name'] = ' '.join(question[0].text_content().split())
                if answer:
                    entity['acceptedAnswer']['text'] = ' '.join(answer[0].text_content().split())
            if 'inLanguage' in schema:
                schema['inLanguage'] = lang
        else:
            if 'url' in schema:
                schema['url'] = url
            if route == '/downloads/' and kind == 'SoftwareApplication':
                schema['softwareRequirements'] = ' '.join(strings['downloads.' + k] for k in (
                    'req_os_d', 'req_win_d', 'ios_tile_desc', 'android_tile_desc'))
            if kind in ('BlogPosting', 'WebPage', 'Blog', 'CollectionPage', 'ContactPage', 'TechArticle'):
                schema['inLanguage'] = lang
                if 'headline' in schema:
                    schema['headline'] = title
                # App guides use the product name. Editorial pages use the localized title.
                if kind != 'BlogPosting' and (kind != 'WebPage' or schema.get('name') == original.findtext('.//title')):
                    schema['name'] = doc.findtext('.//title')
                if kind == 'CollectionPage' and route == '/apps/':
                    cards = doc.xpath('//a[@data-app]')
                    for item, card in zip(schema['mainEntity']['itemListElement'], cards, strict=True):
                        item['url'] = urljoin(SITE, card.get('href'))
                        item['name'] = card.findtext('strong')
                if 'description' in schema:
                    schema['description'] = doc.xpath('//meta[@name="description"]/@content')[0]
                if 'mainEntityOfPage' in schema:
                    schema['mainEntityOfPage'] = url
                if kind == 'BlogPosting':
                    schema['isPartOf']['url'] = SITE + localized('/blog/', lang)
        node.text = json.dumps(schema, ensure_ascii=False).replace('<', '\\u003c')
    return html.tostring(doc, encoding='unicode', doctype='<!DOCTYPE html>') + '\n'


def build():
    pages = {}
    indexed = set()
    for file in sorted(ROOT.rglob('index.html')):
        if file.relative_to(ROOT).parts[0] == 'intl':
            continue
        raw = file.read_text()
        doc = html.fromstring(raw)
        route = '/' + file.relative_to(ROOT).as_posix().removesuffix('index.html')
        if doc.xpath('//link[@rel="canonical"]/@href') != [SITE + route] or doc.xpath('//meta[contains(@content,"noindex")]'):
            continue
        indexed.add(route)
        # Only templates with translated metadata have static language editions.
        if doc.xpath('//title[@data-i18n]'):
            pages[route] = file
    strings = {lang: catalog(ROOT / 'lang' / (lang + '.json')) for lang in LANGUAGES}
    build_shared_catalogs(strings)
    routes = set(pages)
    for route, file in pages.items():
        original = file.read_text()
        # Preserve the source templates and replace only alternate-link declarations.
        clean = re.sub(r'^\s*<link\b[^>]*\bhreflang="[^"]*"[^>]*>\s*$', '', original, flags=re.M|re.I)
        links = [f'  <link rel="alternate" data-static-locale hreflang="{lang}" href="{SITE}{localized(route, lang)}">' for lang in LANGUAGES]
        links.append(f'  <link rel="alternate" hreflang="x-default" href="{SITE}{route}">')
        clean = re.sub(r'\s*</head>', '\n' + '\n'.join(links) + '\n</head>', clean, count=1)
        if original != clean:
            file.write_text(clean)
        source = html.fromstring(clean)
        for lang in LANGUAGES[1:]:
            address = localized(route, lang)
            destination = ROOT / address.strip('/') / 'index.html'
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_text(render(source, route, lang, strings[lang], routes))
            indexed.add(address)
    sitemap = XML.Element('urlset', xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
    for route in sorted(indexed):
        XML.SubElement(XML.SubElement(sitemap, 'url'), 'loc').text = SITE + route
    XML.indent(sitemap, space='  ')
    (ROOT / 'sitemap.xml').write_bytes(XML.tostring(sitemap, encoding='UTF-8', xml_declaration=True) + b'\n')
    print(f'{len(pages)} multilingual routes, {len(indexed)} sitemap URLs')


if __name__ == '__main__':
    build()
