# Tidewritten architecture

## Runtime model

Tidewritten is a static Astro site. Story pages and catalogue data are rendered at build time; the deployed Worker serves the generated files from `dist/`. There is no application database or server-side user account system.

```text
src/content/editions/ + src/pages/ + src/layouts/
                    |
                    v
          Astro + TypeScript build
                    |
                    v
                 dist/
                    |
                    v
       Cloudflare Worker: tidewritten
                    |
                    v
      tidewritten.gcr4cked.dpdns.org
```

## Application structure

| Path | Responsibility |
| --- | --- |
| `src/content/editions/` | English, Hinglish, and Banglish HTML editions |
| `src/lib/catalog.ts` | Parses front matter and creates the typed edition/series catalogue |
| `src/pages/` | Static routes for Home, Library, reader, Bookshelf, Statistics, About, and utility pages |
| `src/layouts/SiteLayout.astro` | Shared site header, navigation, footer, theme bootstrap, and page shell |
| `src/layouts/ReaderLayout.astro` | Reader document shell and reader stylesheet |
| `src/scripts/site.ts` | Global theme toggle and reading-resume widget |
| `src/scripts/reader.ts` | Edition switching, reader preferences, progress, statistics, and reader controls |
| `src/scripts/bookshelf.ts` | Versioned browser-local bookshelf storage |
| `src/styles/tokens.css` | Tailwind theme tokens mapped to existing CSS variables |
| `src/styles/site.css` | Shared site Tailwind entry point |
| `src/styles/reader.css` | Reader Tailwind entry point |
| `src/styles/legacy-*.css` | Focused legacy-layer styles retained for specialized presentation |
| `public/` | Static assets and response headers |
| `scripts/audit-content.mjs` | Source edition metadata, route, chapter-ID, translation, and cover checks |
| `scripts/verify-build.mjs` | Confirms generated story pages and required site routes |
| `tests/e2e/` | Playwright browser acceptance tests |

## Content and canonical routes

Every edition has a unique permalink. English editions define canonical volume identity. Translations declare the English permalink in `translation_of`.

The catalogue parses edition front matter with `gray-matter`. It resolves translated presentation metadata against the matching English edition where appropriate. Astro generates each edition as a static page. When a reader changes language, the TypeScript reader module fetches the selected edition, replaces the story and localized presentation content, preserves the reader position, and leaves the visible URL on the canonical English route.

The sitemap lists canonical English volumes rather than duplicate translation URLs.

## Browser storage contracts

All of these values are local to the current browser origin.

| Key | Purpose |
| --- | --- |
| `tidewritten-personal-bookshelf-v1` | Status and favorite records keyed by canonical volume path |
| `tidewritten-reading-progress-v1` | Last volume, chapter, title, and scroll position |
| `tidewritten-reader-preferences-v1` | Reader appearance preferences |
| `tidewritten-reader-size` | Reader text size |
| `tidewritten-reading-stats-v1` | Active reading time, activity, and completion records |
| `readingHistory` | Recently opened editions |
| `theme` | Global light/dark appearance preference |
| `tidewritten-language:<canonical-volume-path>` | Selected edition for each canonical volume |

Do not rename, remove, or reshape these keys without a compatibility migration and tests. If existing browser data is malformed or unreadable, the bookshelf implementation is designed not to overwrite it.

## Styling layers

Tailwind CSS 4 is integrated through `@tailwindcss/vite`. The theme tokens map onto the existing CSS custom properties so light/dark appearance and reader themes remain data-driven.

Site and reader styles compile through separate entry points. Retained specialized CSS is isolated in the `legacy` cascade layer so utility classes can take precedence. Do not remove a legacy rule solely because it looks old; first confirm that no artwork, reader, theme, responsive, animation, or interaction behavior depends on it.

## Build and validation pipeline

1. `npm ci` installs the lockfile-defined dependencies.
2. `npm run audit:content` validates edition metadata, translation references, unique routes, chapter IDs, and referenced cover files.
3. `npm run check` runs Astro and TypeScript diagnostics.
4. `npm run build` generates static output in `dist/`.
5. `node scripts/verify-build.mjs` checks generated story routes, canonical tags, and required site routes.
6. `npm run test:e2e` runs Playwright browser tests against the local preview server or a supplied `BASE_URL`.
7. The production workflow deploys the validated output to Cloudflare and performs an HTTP smoke check.

## Cloudflare configuration boundary

- `wrangler.jsonc` is the production Worker configuration used by the main-branch deployment workflow.
- `cloudflare.config.ts` is a separate configuration for the manual `cf:deploy` static preview Worker, `tidewritten-migration-preview`.
- Pull-request previews use Wrangler with a per-PR Worker name override; they do not change the production Worker configuration.

Keep these targets distinct. Do not run a preview command as a substitute for the production deployment, or vice versa.

## Archive boundary

The root-level Jekyll-era pages/layouts and the `stories/`, `translation/`, `assets/`, and `bin/` trees are retained as historical/source material. They are not imported by the Astro application. Treat them as archives until their ownership and backup value have been checked; active published editions live under `src/content/editions/`.
