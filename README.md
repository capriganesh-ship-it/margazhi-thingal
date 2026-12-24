# Margazhi Thingal

A mobile-friendly Chennai Margazhi programme explorer with filters, favourites and personalized recommendations.

## Project status

The local application is now available at [`app/index.html`](app/index.html). It is a standalone, dependency-free app with the design system, responsive cards/table views, filters, details, favourites, import/export and preference-driven recommendations.

The public dataset will be independently compiled from official sabha and organizer sources. Third-party aggregators may be used for discovery and cross-checking, but not as the bulk source for republication.

## Repository structure

- `docs/requirements.md` — product requirements and legal/data-source safeguards.
- `data/sources.csv` — source and verification register.
- `data/programmes.public.json` — public official-source programme dataset in JSON form.
- `data/programmes.public.js` — browser-readable public copy used by the application.
- `app/styles.css` — application design-system implementation.
- `app/app.js` — filters, details, favourites, preferences and recommendations.
- `prototype/` — current standalone HTML prototype.

## Data-source policy

For each programme, record the official source URL, source type, collection date, verification status and notes about conflicts or missing information. Do not copy programme posters, logos, photographs, biographies or descriptive promotional text without permission.

## Planned hosting

The intended public deployment is Cloudflare Pages or Workers Static Assets. The first release will not require sign-in; preferences and favourites will remain in browser storage with JSON export/import backups.

## Development

`app/index-public.html` loads the official-source dataset from `data/programmes.public.js` and is the only application build in this public branch. The fuller personal working schedule remains local and is not present here. See `docs/local-data.md` for the separation rules.

## Public Git branch

The branch `public-clean` is the only branch intended to be pushed to a public repository. It has a clean root history containing the official-source build only. Do not push `main` or `official-sources-migration`; their earlier local development history contains the personal working dataset.
