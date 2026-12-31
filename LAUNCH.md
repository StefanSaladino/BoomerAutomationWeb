# Redesign: preview and launch

This branch, `potential-redesign`, holds the redesign as the site itself. It started from `main` at 22e1d4a, so the Boomer OS pages, icons and site files are all here. `main` is still the live site.

The design came from `StefanSaladino/website-templates`, `templates/_drafts/boomer-automation`, at 6fd3abd.

## What keeps it from going live by accident

- `netlify.toml` makes any production build fail. If this branch is merged into `main` too early, Netlify keeps the current live site up.
- `scripts/build.mjs` publishes with `SITE_STAGE = "preview"`: every page is noindex and robots.txt blocks crawlers.

## Before launch

`SITE_STAGE=live node scripts/build.mjs` fails until the first two are done, and names what is left.

1. **About:** add Stefan Saladino's portrait in place of "Portrait coming soon".
2. **Privacy:** confirm the services named, how long information is kept and the effective date. Then remove "Draft for review" and the preview wording.
3. **Forms:** send a real message from Contact and from Home on a Netlify deploy, and check that both arrive. Both use the form named `contact`, the same name as on the live site, so its Netlify notifications should apply. Each message says which page it came from.

## The launch switch

In `netlify.toml`, set `SITE_STAGE = "live"` and delete the `[context.production]` block. That is the only switch: the build then allows indexing on the main pages. The concepts and the Boomer OS pages stay unlisted.

Then merge into `main`, submit `sitemap.xml` in Search Console and check the live addresses.

## Search details

- Every main page has a description and structured data. The build checks both.
- Keep reviews and star ratings out of the structured data. Google does not show stars for reviews a business publishes about itself, and asks sites not to copy ratings from other sites.

## Addresses

- Service pages live under `/services/`, the planner at `/resources/advertising-planner`, the guides under `/guides/`.
- `/systems` leads to `/services/automation-systems`. The two old guide PDFs lead to the new website and social media guides.
- All of this is in `_redirects`. The build checks every link, file, redirect and sitemap address.

## Concepts

The six concepts are copied into `concepts/`, about 113 MB, so they open on this site and nothing is fetched from another site. Working files were left out. The photos in CALIBRE and Sera used to load from Pexels and are now stored here. Their "back" links lead to the portfolio.

To update one, copy its files again from `website-templates/templates`. Sera is the `restaurant` folder there.

## Security policy

The live policy in `_headers` is unchanged except for `blob:` images, which Affogato needs in browsers that cannot decode its frames in the background.
