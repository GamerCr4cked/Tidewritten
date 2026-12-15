# Tidewritten — current technical notes

## Current platform

- Production is Astro static output deployed to Cloudflare Workers Static Assets.
- Worker name: `tidewritten`.
- Canonical hostname: `tidewritten.gcr4cked.dpdns.org`.
- Source of truth for active application code: `src/` and `public/`.
- Node.js 22+ is used by CI.
- Tailwind CSS 4 is the primary layout/component styling system.

## Content

- Active edition sources: `src/content/editions/{en,hinglish,banglish}/`.
- HTML story bodies and YAML front matter are parsed with `gray-matter`.
- English editions define canonical volume identity.
- Translations point to the English volume through `translation_of`.
- Astro generates one static page per edition.
- The sitemap contains canonical English volume URLs, not duplicate translation URLs.
- Optional presentation metadata includes `cover_image`, `cover_alt`, `series_description`, `synopsis`, `author_note`, and `illustrations`.

## Reader behavior

- Language switching loads an edition in place and preserves the canonical English URL.
- Language preference is stored per canonical volume under `tidewritten-language:<canonical-volume-path>`.
- Reader settings are stored under `tidewritten-reader-preferences-v1` and `tidewritten-reader-size`.
- Reading progress uses `tidewritten-reading-progress-v1`.
- Global appearance uses `theme`.
- Recent reading uses `readingHistory`.
- Statistics use `tidewritten-reading-stats-v1`.

## Bookshelf

- Storage key: `tidewritten-personal-bookshelf-v1`.
- Data is browser-local and keyed by canonical English volume path.
- Supported statuses: `want-to-read`, `currently-reading`, and `completed`.
- Favorite is independent of reading status.
- Invalid or unreadable existing data must not be overwritten.

## Styling

- Tailwind CSS 4 is integrated through `@tailwindcss/vite`.
- `src/styles/tokens.css` maps existing theme variables into Tailwind tokens.
- `site.css` and `reader.css` are separate entry points.
- Specialized site, reader, and Library styles remain isolated in the `legacy` cascade layer.
- Do not remove custom CSS without checking theme behavior, reader presentation, artwork, responsive rules, and animation dependencies.

## Validation

- `npm ci`
- `npm run audit:content`
- `npm run check`
- `npm run build`
- `node scripts/verify-build.mjs`
- `npm run test:e2e`

Production deployment is handled by GitHub Actions on `main` using `wrangler.jsonc`. Pull requests receive validation; same-repository PRs also receive isolated Cloudflare preview Workers. The optional `npm run cf:deploy` command uses `cloudflare.config.ts` to deploy an already-built `dist/` directory to the separate `tidewritten-migration-preview` Worker.
