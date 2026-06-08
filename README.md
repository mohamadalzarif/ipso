# AUC Global Partnerships and Study Abroad Mapping Dashboard

MVP Next.js application for the **AUC Global Partnerships and Study Abroad Mapping Dashboard**. It creates one cleaned local data pipeline from the IPSO master workbook and renders two dashboards:

- **Public Study Abroad Explorer** at `/` and `/student`, designed for GitHub Pages.
- **Internal Global Partnership Portfolio** at `/internal`, intended only for a future authenticated AUC/SMIE deployment.

The default build uses local JSON files and OpenStreetMap-compatible Leaflet tiles. It does **not** require Google Maps, Mapbox, paid geocoding, or private API keys.

## Privacy model

GitHub Pages is public static hosting. Public deployment must be run with `PUBLIC_ONLY=true GITHUB_PAGES=true` and must publish only `data/generated/partners.public.json`. The public dataset intentionally omits internal notes, responsible-office fields, contacts, agreement inventory links, Google Drive/Docs URLs, emergency contacts, and ISAB Partner Email List data.

The `/internal` route is an MVP placeholder with a prominent warning. Replace it with institutional authentication before using real internal data.

## Install

```bash
npm install
```

## Run locally

```bash
npm run generate:data -- "./IPSO Master Partnership List (as of Fall 2025).xlsx"
npm run dev
```

If the workbook is absent, the generator writes safe sample data so the UI and tests can run.

## Regenerate datasets from the workbook

Place the Excel workbook locally (do not commit it) and run:

```bash
npm run generate:data -- "./IPSO Master Partnership List (as of Fall 2025).xlsx"
```

Generated outputs are:

- `data/generated/partners.normalized.json`
- `data/generated/partners.public.json`
- `data/generated/partners.internal.json`
- `data/generated/data_quality_report.json`

Partnership sheets read by the script are Europe, Erasmus+, North America, US Affiliates (UG ISAB Only), Asia, MENA, UK, Latin America, Global Consortia, MOU Only, agreement about to expire, Expired (Iman to Follow-Up), and Inactive (All). The `ISAB Partner Email List` sheet is not used for public map data.

## Review data quality

Open `data/generated/data_quality_report.json` after each refresh. It summarizes missing city, country, website, coordinates, duplicates, and rows needing manual review.

## Update geocodes

Coordinates are never sent to third-party geocoding services by default. Fill `data/geocodes.csv` manually with verified latitude/longitude values, then update workbook fields or extend the normalization script to merge the lookup file.

## Run validation and privacy tests

```bash
npm test
npm run test:privacy
npm run build
```

Privacy tests fail if public JSON contains emails, Google Drive/Docs URLs, internal notes, agreement inventory, or related restricted content.

## GitHub Pages deployment

The repository is prepared for `auc-global-partnerships-map` and the URL pattern:

```text
https://<github-username>.github.io/auc-global-partnerships-map/
```

To deploy:

1. Create a GitHub repository named `auc-global-partnerships-map`.
2. Commit and push this project.
3. In GitHub, open **Settings → Pages**.
4. Set the source to **GitHub Actions**.
5. Push to `main`; `.github/workflows/pages.yml` runs tests and exports the public-only static site.

For manual public export:

```bash
PUBLIC_ONLY=true GITHUB_PAGES=true npm run build
```

## Updating when the workbook changes

1. Download the newest IPSO workbook locally.
2. Run `npm run generate:data -- "./path/to/workbook.xlsx"`.
3. Review `data/generated/data_quality_report.json`.
4. Fix workbook values or update `data/geocodes.csv`.
5. Run `npm test` and `PUBLIC_ONLY=true GITHUB_PAGES=true npm run build`.
6. Commit only safe application code and approved generated public/static data.

## Limitations and production next steps

- Static GitHub Pages should host only the public dashboard.
- The internal dashboard needs real AUC/SMIE SSO or equivalent authentication before production use.
- Manual geocode lookup is intentionally conservative; no internal data is sent to geocoding vendors.
- Column matching is alias-based and may need updates if workbook headings change significantly.
