# Boomer Automation — redesign preview

This is a static HTML/CSS/JavaScript site. Public page URLs and guide URLs remain unchanged. No framework or package install is required. Production remains on `main`.

## Structure

- Root HTML: main website pages, contact brief and industry reference; Netlify routing, security and indexing configuration.
- `assets/css/`: shared interior/navigation styles and page-specific styles; publication styles.
- `assets/js/`: shared navigation/interior scripts, page-specific interactions and resources planner.
- `assets/data/`: planner module and benchmark CSV/JSON.
- `assets/images/`: brand, editorial and project artwork; `assets/icons/`: favicons and PWA icons.
- `concepts/`: self-contained portfolio experiences, unchanged from the migration.
- `guides/`: public HTML, PDF and accessible text publications. Source pricing data is in `docs/publications.json`.
- `scripts/`: preview build, pinned media manifest and PDF generator. `docs/`: staging notes and provenance; neither folder is published.

## Build and maintenance

From the repository root with Node 22, run `node scripts/prepare-redesign-preview.mjs`. This requires network access to the pinned public OLTRE source for 19 integrity-checked assets; output is `dist/`. The build refuses production context. See `docs/REDESIGN-STAGING.md` before changing deployment settings.

Run `node scripts/build-publications.mjs` to regenerate the three PDFs from the publication source; review generated PDFs and their corresponding HTML/text before committing. The cleanup did not regenerate or change PDF bytes. Keep concept dependencies and provenance intact. Use revalidating CSS/JS caching for stable file names. Legacy production assets are available on `main`; legacy public guide and benchmark download URLs are maintained by redirects and the build's guide aliases.
