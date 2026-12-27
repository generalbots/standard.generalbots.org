#!/usr/bin/env python3
"""Generate consistent, accessible legacy redirect stubs from the app catalog."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://standard.generalbots.org'
catalog = json.loads((ROOT / 'data/app-catalog.json').read_text())
app_pages = json.loads((ROOT / 'data/app-pages.json').read_text())
guide_ids = set(json.loads((ROOT / 'data/app-guide-copy.json').read_text()))
entries = {entry['id']: entry for entry in catalog['apps']}
redirects = {}
for app in app_pages['apps']:
    aid = app['id']
    if aid in guide_ids:
        continue
    if aid in catalog['redirects']:
        redirects[aid] = catalog['redirects'][aid]
    elif aid in entries and (entries[aid].get('comparison') or entries[aid].get('reference')):
        redirects[aid] = entries[aid].get('comparison') or entries[aid].get('reference')
redirects['pricing'] = '/hosting/'


def page(route, target):
    if route == 'pricing':
        label = 'Pricing'
    else:
        label = route.replace('-', ' ').title()
    canonical = target if target.startswith('http') else SITE + target
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{label} | General Bots Standard</title>
  <meta name="robots" content="noindex, follow">
  <meta http-equiv="refresh" content="0; url={target}">
  <link rel="canonical" href="{canonical}">
</head>
<body><main><h1>{label}</h1><p>This page has moved. <a href="{target}">Continue to {label}</a></p></main></body>
</html>
'''


if __name__ == '__main__':
    for route, target in redirects.items():
        (ROOT / route / 'index.html').write_text(page(route, target))
    print(f'wrote {len(redirects)} redirect pages')
