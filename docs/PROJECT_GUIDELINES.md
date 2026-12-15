# Tidewritten project guidelines

These guidelines apply to maintenance and feature work on the active Tidewritten application.

## Current platform

- Active application: Astro static site with TypeScript and Tailwind CSS 4.
- Production hosting: Cloudflare Workers Static Assets.
- Production Worker: `tidewritten`.
- Canonical host: https://tidewritten.gcr4cked.dpdns.org/
- GitHub is the source repository and CI/CD platform, not the production static host.
- The Astro and Tailwind migrations are complete.

## Content preservation

- Active editions live under `src/content/editions/{en,hinglish,banglish}/`.
- Do not rewrite story prose, chapter headings, character names, titles, or translation text during technical maintenance.
- Keep English, Hinglish, and Banglish editions connected through `translation_of` metadata.
- Keep the canonical English permalink as the reader URL while switching editions in place.
- Preserve language preference independently for each canonical volume.
- Preserve cover, synopsis, series description, author note, and illustration metadata. Never invent metadata or artwork.

## Reader behaviour

- Preserve global dark/light theme and reader appearance settings.
- Preserve reading progress, resume behavior, active-time statistics, chapter completion rules, and previous/next volume navigation.
- Language switching must preserve scroll/chapter position without changing the visible canonical URL.
- Local reading data is browser-local; never describe it as account-synced.

## Bookshelf and Library

- The Library has one card per canonical series, not one card per translation.
- Preserve search, genre, language, publication status, sorting, and keyboard-operable volume chooser.
- Keep Recently Updated unavailable while trustworthy `content_updated` dates are absent.
- Preserve bookshelf statuses, favorites, and browser-storage compatibility.

## Engineering

- Use Astro components/layouts and focused TypeScript modules; avoid recreating monolithic layouts.
- Use Tailwind CSS 4 utilities and theme tokens as the primary styling system.
- Keep custom CSS focused on complex story presentation, artwork, animations, and specialized reader behavior.
- Preserve accessible labels, keyboard focus, reduced-motion support, semantic HTML, and responsive layouts.
- Validate local image paths and preserve artwork fallbacks.
- Run the full validation sequence before release:

  ```sh
  npm ci
  npm run audit:content
  npm run check
  npm run build
  node scripts/verify-build.mjs
  npm run test:e2e
  ```

- Feature work must use a branch and pull request. Do not deploy a feature branch to the production Worker.
- Production deployment uses Wrangler and `wrangler.jsonc`.
- The optional `cf:deploy` command is a separate manual preview target; never use it as production deployment.
- Review the legacy Jekyll/source archive before deleting or moving files.
