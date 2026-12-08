#!/usr/bin/env python3
# /// script
# dependencies = ["lxml>=5"]
# ///
"""Check internal pages, assets, SVG symbols, metadata, language editions and sitemap."""
import json
import re
from collections import Counter
from pathlib import Path
from urllib.parse import unquote, urlsplit

from lxml import etree, html

ROOT = Path(__file__).resolve().parents[1]
HOST = 'standard.generalbots.org'


def check():
    known_ids = {}
    references = []
    alternates = {}
    indexed = set()
    errors = []
    files = sorted(ROOT.rglob('index.html')) + [ROOT / '404.html', *ROOT.glob('partials/*.html')]
    for file in files:
        route = '/' + file.relative_to(ROOT).as_posix().removesuffix('index.html')
        doc = html.fromstring(file.read_text())
        ids = doc.xpath('//*[@id]/@id')
        known_ids[file] = set(ids) | set(doc.xpath('//a[@name]/@name'))
        if len(ids) != len(set(ids)):
            errors.append(f'{route} has duplicate IDs')
        for tag in doc.iter():
            if not isinstance(tag.tag, str):
                continue
            for attr in ('href', 'src', 'hx-get'):
                if not tag.get(attr) or (tag.tag == 'link' and tag.get('rel') in ('canonical','alternate')):
                    continue
                references.append((file, tag.get(attr)))
            for css_url in re.findall(r'url\(["\']?(/[^)"\']+)', tag.get('style','')):
                references.append((file, css_url))
        if '/partials/' in route:
            continue
        canonical = doc.xpath('//link[@rel="canonical"]/@href')
        if len(canonical) != 1:
            errors.append(f'{route} requires one canonical URL')
        if doc.xpath('//meta[@http-equiv="refresh"]'):
            continue
        for element in ('//title', '//main', '//h1', '//meta[@name="description"]'):
            if len(doc.xpath(element)) != 1:
                errors.append(f'{route} requires one {element}')
        for node in doc.xpath('//script[@type="application/ld+json"]'):
            try:
                json.loads(node.text)
            except (ValueError, TypeError):
                errors.append(f'{route} has invalid JSON-LD')
        if canonical == ['https://' + HOST + route] and not doc.xpath('//meta[contains(@content,"noindex")]'):
            indexed.add(canonical[0])
        pairs = doc.xpath('//link[@data-static-locale]')
        if pairs:
            targets = {a.get('hreflang'): a.get('href') for a in pairs}
            alternates[route] = targets
            if len(targets) != 10 or targets.get(doc.get('lang')) != canonical[0]:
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
    for route, targets in alternates.items():
        for url in targets.values():
            if alternates.get(urlsplit(url).path) != targets:
                errors.append(f'{route} has a non-reciprocal language link to {url}')
    sitemap = etree.parse(str(ROOT / 'sitemap.xml')).xpath('//*[local-name()="loc"]/text()')
    if indexed != set(sitemap) or len(sitemap) != len(set(sitemap)):
        errors.append('Sitemap entries must equal the set of unique indexable Standard canonical URLs')
    for reason, count in Counter(errors).items():
        print(f'{reason} ({count})')
    print(f'{len(files)} HTML files, {len(references)} references, {len(indexed)} sitemap URLs, {len(errors)} errors')
    return bool(errors)


if __name__ == '__main__':
    raise SystemExit(check())
