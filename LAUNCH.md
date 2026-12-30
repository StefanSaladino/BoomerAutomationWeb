# Redesign: preview and launch

This branch, `potential-redesign`, holds the redesign as the site itself. It started from `main` at 22e1d4a, so the Boomer OS pages, icons and site files are all here. `main` is still the live site.

The design came from `StefanSaladino/website-templates`, `templates/_drafts/boomer-automation`, at 6fd3abd.

## What keeps it from going live by accident

- `netlify.toml` makes any production build fail. If this branch is merged into `main` too early, Netlify keeps the current live site up.
- `scripts/build.mjs` publishes with `SITE_STAGE = "preview"`: every page is noindex and robots.txt blocks crawlers.
- The contact forms are not connected. They show a review of the message and send nothing.

## Before launch

`SITE_STAGE=live node scripts/build.mjs` fails until the first four are done, and names what is left.

1. **About:** add Stefan Saladino's portrait in place of "Portrait coming soon".
2. **Contact form:** put `data-netlify="true" netlify-honeypot="bot-field"` back on the form in `contact.html`, remove `data-preview="true"` and the preview notices, and add a hidden `form-name` field with the value `contact`. The live site's form also sends a `subject` field. Test a real message end to end.
3. **Home form:** connect it the same way with its own form name, or link to Contact instead. It is a separate form with its own review step in `assets/js/home-inquiry.js`.
4. **Privacy:** confirm the services named, how long information is kept and the effective date. Then remove "Draft for review" and the preview wording.
5. **Search details:** the live site describes each page to search engines (page type, breadcrumbs, project and guide lists). Only the business details were carried over, on Home. The three guides and the industry reference have no search description yet.
6. **llms.txt:** the addresses match the redesign. Check that the service and scope notes still hold.

## The launch switch

In `netlify.toml`, set `SITE_STAGE = "live"` and delete the `[context.production]` block. That is the only switch: the build then allows indexing on the main pages. The concepts and the Boomer OS pages stay unlisted.

Then merge into `main`, submit `sitemap.xml` in Search Console and check the live addresses.

## Addresses

- Service pages live under `/services/`, the planner at `/resources/advertising-planner`, the guides under `/guides/`.
- `/systems` leads to `/services/automation-systems`. The two old guide PDFs lead to the new website and social media guides.
- All of this is in `_redirects`. The build checks every link, file, redirect and sitemap address.

## Concepts

The six concepts are copied into `concepts/`, about 113 MB, so they open on this site and nothing is fetched from another site. Working files were left out. The photos in CALIBRE and Sera used to load from Pexels and are now stored here. Their "back" links lead to the portfolio.

To update one, copy its files again from `website-templates/templates`. Sera is the `restaurant` folder there.

## Security policy

The live policy in `_headers` is unchanged except for `blob:` images, which Affogato needs in browsers that cannot decode its frames in the background.
