# Tidewritten — Current technical notes

## Architecture
Tidewritten is being migrated from Jekyll/Liquid to Astro static output with TypeScript browser modules. Cloudflare Workers Static Assets is the target host. GitHub remains the source repository and GitHub Actions validates the build.

## Content model
- Source editions live under src/content/editions/{en,hinglish,banglish}/.
- Existing HTML chapter content and YAML front matter are retained.
- gray-matter parses metadata; Astro generates one static page per edition permalink.
- English editions define canonical volume identity.
- Translations point to the English volume through translation_of.
- Optional presentation metadata includes cover_image, cover_alt, series_description, synopsis, author_note, and illustrations.
- Missing translated presentation metadata falls back to the matching canonical English edition, then series metadata where applicable.

## Canonical reader behaviour
- English volume routes are canonical.
- Direct translation routes remain available but normalize the visible URL to the canonical English route.
- Language switching fetches the selected static edition in place, updates localized metadata and chapter content, and preserves scroll position.
- Language choice is stored per canonical volume under the existing tidewritten-language: key prefix.
- Reading progress uses tidewritten-reading-progress-v1.
- Reader preferences use tidewritten-reader-preferences-v1 and tidewritten-reader-size.
- Global appearance uses theme.
- Recently opened volumes use readingHistory.
- Statistics use tidewritten-reading-stats-v1 and preserve the v1-to-v2 time/activity migration.

## Bookshelf
- Existing key: tidewritten-personal-bookshelf-v1.
- Data is browser-local and keyed by canonical English volume path.
- Supported statuses: want-to-read, currently-reading, completed.
- Favorite is independent from reading status.
- Invalid or unreadable existing data must not be overwritten.

## Library
- One card per canonical series.
- Translation editions are shown as available language options, not duplicate catalogue entries.
- Filters include search, genre, language, and publication status.
- Recently Updated remains disabled while reliable content_updated metadata is absent.
- Multi-volume series use a keyboard-accessible volume chooser; standalone volumes open directly.

## Build and deploy
- Node.js 22+
- npm install
- npm run check
- npm run build
- Output directory: dist/
- Production cutover is blocked until content, route, storage, responsive, accessibility, and Cloudflare preview checks pass.
