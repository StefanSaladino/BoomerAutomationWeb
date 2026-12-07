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

## B26 — flagship creative enhancement (staging only)
B26.1/2 refines the existing opening and lion-to-gallery motion score. The original lion is revealed through controlled light, travels to the measured resting hero position, then dissolves into the live emblem. The existing 12 fragments hold the cut silhouette, separate, travel in shallow arcs and compress into the same gold rails before the first artwork reveals. Desktop/mobile scroll distances are tuned independently; native reverse scrolling, keyboard skip/replay, static content and reduced motion are retained. No imagery, new claims or production configuration changes. Source-level checks only; deployed Chromium/WebKit, physical-device and performance review remain required before B26.3. The 6/7 concept is not part of this repository or this pass.
