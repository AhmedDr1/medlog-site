# Casedeck website

Landing page and waitlist for Casedeck, served by GitHub Pages. Sign-ups go to Supabase (EU), insert-only.

## Richtzahlen pages

`richtzahlen/*/index.html` are built, don't edit them by hand. Run `node tools/build-richtzahlen.mjs`; the layout is in `tools/richtzahlen/template.html`, the numbers in `tools/richtzahlen/*.json` (copied from the app's catalogue, which is checked against the Ärztekammer's PDF). The list of pages is in `tools/richtzahlen/pages.mjs`; `sitemap.xml` and the overview are built too. Share images: `node tools/build-og.cjs` (needs Playwright). A new page also has to be added to `counted_pages` in the counter database.

## Visitor counter

`count.js` adds 1 to a daily total per page and source, without cookies or personal data. The database side and the query to read the numbers are in `tools/db/visitor-counter.sql`. If the counter changes, update `datenschutz.html` (DE and EN).

`ref.js` passes the `?ref=` tag of a shared link on to our own pages, so a signup on a later page keeps its source. It only changes links and stores nothing.
