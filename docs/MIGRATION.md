# Jekyll to Astro migration record

## Migration objective

This is a technology-only transfer. The original Tidewritten site on `main` is the visual and behavioral source of truth. Astro, TypeScript, and Cloudflare replace the build and hosting stack; they must not introduce a redesign.

## Non-negotiable fidelity invariants

1. Preserve the original page structure, content hierarchy, copy, typography, spacing, colours, artwork, responsive breakpoints, and navigation.
2. Preserve original animations, easing, transitions, hover states, control placement, menus, and keyboard/touch interactions.
3. Preserve the original reader panel, language picker, Customize menus, mobile reader menu, progress indicators, theme toggle, volume introduction, bookshelf controls, illustrations, author note, volume navigation, and endnote.
4. Preserve every published English, Hinglish, and Banglish edition and its original story wording.
5. Preserve existing public permalinks and legacy redirect routes.
6. Preserve the original browser-local storage keys and their existing data contracts.
7. Do not add visual features, change wording, or redesign a page during the technology-transfer phase. Any design work is a separate later phase and requires a separate request.
8. Keep the production deployment and DNS untouched until the migrated preview passes parity and functional acceptance.

## Technology mapping

| Original | Migrated |
| --- | --- |
| Jekyll page/layout rendering | Astro pages and layouts |
| Liquid page metadata and loops | TypeScript catalogue data and Astro rendering |
| Original global `assets/css/style.css` | `src/styles/legacy-site.css` (curated; 111.6 KB reduced to 40.5 KB) |
| Original reader layout's embedded stylesheet | `src/styles/legacy-reader.css` (extracted into the reader-only legacy layer) |
| Original Library page's embedded stylesheet | `src/styles/legacy-library.css` (isolated in the legacy layer and loaded only on the Library route) |
| Browser scripts | TypeScript modules where logic is migrated; original script retained where its behavior is still the source of truth |
| GitHub Pages build/deploy | Cloudflare Workers Static Assets preview and gated production deployment |

## Content and asset invariants

- All 56 original edition files were migrated byte-for-byte.
- All 17 original cover files were migrated byte-for-byte.
- The original site stylesheet and bookshelf script are retained as compatibility assets.
- Story prose and translation text are not to be rewritten during this phase.

## Storage contracts

- `tidewritten-personal-bookshelf-v1`: statuses and favorites keyed by canonical volume path.
- `tidewritten-reading-progress-v1`: last position, volume, chapter and scroll offset.
- `tidewritten-reader-preferences-v1`: reader theme, accent, line spacing and width.
- `tidewritten-reader-size`: reader text size.
- `tidewritten-reading-stats-v1`: active time, chapter/volume completion and daily activity.
- `readingHistory`: recently opened editions.
- `theme`: global appearance preference.
- `tidewritten-language:<canonical-volume-path>`: selected edition for each volume.

## Acceptance checklist

### Technology and content
- [ ] Clean dependency install, type-check, content audit, and static build pass.
- [ ] Every original route, permalink, redirect, and chapter anchor is present.
- [ ] Every edition and story body matches the original source.
- [ ] Cloudflare preview deployment and remote browser tests pass.

### Visual parity
- [ ] Compare Home, Library, Bookshelf, About, Statistics, Coming Soon, 404, and the epilogue against the original site.
- [ ] Compare reader pages on desktop and mobile, including the floating control panel and mobile menu.
- [ ] Verify original typography, spacing, colour tokens, artwork, and responsive breakpoints.
- [ ] Verify original animation timing, easing, transitions, and hover states.
- [ ] Confirm no migration-only redesign styles are active.

### Behavior
- [ ] Verify in-place language switching, canonical URLs, and per-volume language persistence.
- [ ] Test bookshelf and progress using real legacy browser data.
- [ ] Test text size, theme, accent, line spacing, reading width, and reset behavior.
- [ ] Test chapter tracking, active reading-time accounting, and statistics.
- [ ] Check keyboard, touch, reduced-motion, and accessibility behavior.

## Deployment safety

- The migration branch and Cloudflare preview are isolated from production.
- Production DNS, the current production site, and the open migration pull request must remain unchanged until the full acceptance checklist is complete and the owner explicitly approves cutover.


## Tailwind CSS 4 migration

The Tailwind migration is a separate styling phase after the Astro/TypeScript/Cloudflare transfer. It is not a redesign.

- Astro integrates Tailwind CSS 4 through `@tailwindcss/vite`.
- `src/styles/tokens.css` exposes the existing Tidewritten aquatic palette and typography as Tailwind theme tokens.
- `src/styles/site.css` and `src/styles/reader.css` compile Tailwind separately for the site shell/pages and reader.
- Retained site, reader, and Library styles are isolated in the `legacy` cascade layer. Tailwind utility classes can override migrated presentation without rewriting story markup or changing the current appearance all at once.
- Custom CSS is retained only where it still owns specialized story typography, dialogue and character presentation, artwork, pseudo-elements, reader effects, animations, or browser-specific behavior. Remove redundant legacy rules after their utility replacements pass visual and interaction checks.
- Unused intermediate stylesheets are removed once confirmed unreferenced.

The migration must preserve the full visual identity, page routes, canonical URLs, story content, language switching, per-volume language memory, browser storage contracts, reader settings, progress, bookshelf, and statistics. Production deployment remains unchanged until the full preview acceptance checklist passes.
