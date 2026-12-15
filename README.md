# Tidewritten

Tidewritten is an independent multilingual light-novel catalogue and reading site. It is built with **Astro, TypeScript, and Tailwind CSS 4**, and deployed as static assets on **Cloudflare Workers**.

- **Live site:** https://tidewritten.gcr4cked.dpdns.org/
- **Source:** https://github.com/GamerCr4cked/Tidewritten
- **Production Worker:** `tidewritten`
- **Status:** Complete — maintenance. Core platform, content migration, and production deployment are finished; future work is limited to content updates, fixes, and compatibility maintenance.

## Technology

| Area | Implementation |
| --- | --- |
| Site generation | Astro static output |
| Language | TypeScript and browser-native JavaScript |
| Styling | Tailwind CSS 4 with project theme tokens and focused custom CSS |
| Story metadata | YAML front matter parsed with `gray-matter` |
| Story rendering | Static Astro routes generated from HTML edition files |
| Hosting | Cloudflare Workers Static Assets |
| CI/CD | GitHub Actions, Playwright, and Wrangler |

Node.js 22 or newer is required.

## Local development

```sh
npm ci
npm run dev
```

Useful project checks:

```sh
npm run check
npm run audit:content
npm run build
node scripts/verify-build.mjs
npx playwright install chromium
npm run test:e2e
npm run preview
```

The Playwright suite uses the built site through Astro's preview server when `BASE_URL` is not set. Build the project before running it locally.

## Content model

Published editions are stored under `src/content/editions/`:

- `en/` — English
- `hinglish/` — Romanized Hindi
- `banglish/` — Romanized Bangla

Each edition is an HTML document with YAML front matter. The English edition defines the canonical volume URL; translated editions point to it through `translation_of`. All edition routes are generated at build time. The reader switches language in place, keeps the canonical URL, and remembers the selected language separately for each volume.

Story text, titles, chapter headings, character names, and translations are content—not styling migration material. Do not rewrite them during technical maintenance.

## Styling architecture

- `src/styles/tokens.css` maps the existing Tidewritten palette and type families into Tailwind theme tokens.
- `src/styles/site.css` is the entry point for shared site pages and components.
- `src/styles/reader.css` is the separate reader entry point.
- `src/styles/legacy-site.css`, `legacy-reader.css`, and `legacy-library.css` retain specialized visual treatments in the lower-priority `legacy` cascade layer.

Tailwind utilities are the primary system for page and component layout. Custom CSS remains where it is clearer for story typography, artwork, decorative effects, animations, and reader-specific presentation. The migration is complete; these legacy-layer files are not an unfinished Tailwind migration.

## Browser-local features

The bookshelf, reading progress, reader preferences, reading statistics, recent history, theme, and per-volume language choice are stored in the current browser. They are not account-synced and do not automatically transfer between browsers or devices.

The storage keys and compatibility contracts are documented in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Deployment

Production is deployed to the Cloudflare Worker `tidewritten` from `main`. The production workflow installs dependencies, audits story content, type-checks, builds, verifies generated routes, runs Playwright, deploys with Wrangler, and checks the canonical hostname. A separate manual preview command, `npm run cf:deploy`, uses the pinned Cloudflare `cf` CLI configuration to deploy an already-built `dist/` directory to the isolated `tidewritten-migration-preview` Worker.

Pull requests targeting `main` run validation. Same-repository pull requests also receive an isolated Cloudflare preview deployment.

## Repository layout

```text
Tidewritten/
├── .github/workflows/   # Validation, preview, and production deployment
├── docs/                # Architecture, deployment, migration, and project guidance
├── public/              # Static files copied into the production build
├── scripts/             # Content audit and build verification
├── src/                 # Active Astro application and published editions
├── tests/               # Browser acceptance tests
├── Checks/              # Project QA notes and planning
├── bin/                 # Archived original story material
├── stories/              # Archived source manuscripts
├── translation/          # Archived translation/source material
├── assets/               # Retained legacy artwork/assets
├── _layouts/             # Retained Jekyll-era layout archive
├── package.json
├── astro.config.mjs
└── wrangler.jsonc
```

The root-level Jekyll-era pages and configuration, along with the archive directories above, are historical/source material. They are not active Astro entry points. Keep them intact unless their contents and references have been reviewed.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Deployment and rollback](docs/DEPLOYMENT.md)
- [Migration record](docs/MIGRATION.md)
- [Project guidelines](docs/PROJECT_GUIDELINES.md)
