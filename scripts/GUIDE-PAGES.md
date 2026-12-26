# Guide pages authoring

## Route ownership

| Routes | English generator | Shared helpers |
|---|---|---|
| `/integrations/channels/*` | `scripts/build-channel-guides.py` | `scripts/guide_layout.py` |
| `/integrations/enterprise/*` | `scripts/build-enterprise-guides.py` | `scripts/guide_layout.py` |
| `/integrations/team-work/*` | `scripts/build-team-guides.py` | `scripts/guide_layout.py` |
| `/features/*`, `/general-bots/llm/` | `scripts/build-feature-guides.py` | `scripts/guide_layout.py` |
| `/resources/**` | `scripts/build-learning-guides.py` | `scripts/guide_layout.py`, `js/workshop.js` |
| `/use-cases/*` | `scripts/build-use-cases.mjs` | `scripts/workflow-figure.mjs`, `data/workflow-figures.json` |
| `/integrations/finance/`, `/integrations/virtual-assistants/chat-gpt/` | `scripts/build-legacy-integrations.py` | `scripts/guide_layout.py` |
| Legacy redirect routes | `scripts/fix_legacy_redirects.py` | — |

Generated `index.html` files and `intl/` editions must not be hand-edited. Edit the generator, `lang/en.json`, the ten locale catalogs (`lang/{pt,es,fr,de,ja,zh-cn,it,ko,ru}.json`), `css/guide-pages.css`, data files, or assets, then rebuild.

## Build commands

```bash
python3 scripts/build-channel-guides.py
python3 scripts/build-enterprise-guides.py
python3 scripts/build-team-guides.py
python3 scripts/build-feature-guides.py
python3 scripts/build-learning-guides.py
node scripts/build-use-cases.mjs
python3 scripts/build-legacy-integrations.py   # when present
python3 scripts/build-localized-pages.py
node scripts/validate-app-pages.mjs
python3 scripts/check-site.py
```

`build-localized-pages.py` creates all ten locale editions and `sitemap.xml`. It also localizes visible breadcrumbs, FAQ entries, JSON-LD `BreadcrumbList`/`FAQPage`, canonical URLs, hreflang links, and OG metadata.

## Long-form components (`scripts/guide_layout.py`)

- `breadcrumb([(key, href_or_None), ...])` + `breadcrumb_schema(...)`
- `glance_html([(label_key, value_key), ...])`
- `matrix_html(caption_key, column_keys, rows)`
- `flow_html(step_keys)` / `simple_steps([(heading_key, body_key), ...])`
- `cards_html([(heading_key, body_key, href, link_key), ...])`
- `guide_section(section_id, heading_key, body_keys=(), inner='', kicker_key=None)`
- `faq_html([(question_key, answer_key), ...])` + `faq_schema(...)`
- `layout(..., breadcrumbs=..., extra_schema=[...], hero_badges=..., extra_class=' ... long-guide')`

Add visible strings with `data-i18n`. `check-site.py` verifies long guides with the `long-guide` body class: visible breadcrumb and matching `BreadcrumbList` schema, visible FAQ and matching `FAQPage` schema, section ids/headings, and image `alt`/dimensions. Existing family assertions also remain in place.

## Images

- Store heroes under `/img/standard/<slug>.webp` and thumbnails under `/img/standard/thumbs/<slug>.webp`.
- Use explicit `width`/`height`; eager/high priority for hero, lazy/async below the fold.
- Convert to WebP; keep hero images around 60–160 KB and section images under about 200 KB.
- Generated editorial imagery must be made with `tools.generate_image` and must not contain readable text, letters, logos, brand marks, or fake UI screenshots. Example prompt pattern:

  > Editorial illustration, 16:9 wide composition, clean modern enterprise style with purple/teal/amber accents on a very light neutral background: [SUBJECT]. Clear focal point, generous negative space, no readable text, no letters, no logos, no brand names, no fake UI screenshots, no distorted faces or hands, high detail.

- Real product UI captures must come from the shipped UI (or a mounted suite screen) with synthetic data clearly labelled in the caption. Never generate fake UI.
- Code-native diagrams/tables use real localized HTML text (not baked into SVG/raster) and work at 360 px in light and dark themes.
