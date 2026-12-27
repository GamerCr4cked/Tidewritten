# Tidewritten

Tidewritten is a multilingual light-novel catalogue and reading site built with **Astro, TypeScript, and Tailwind CSS 4**, deployed as static assets on **Cloudflare Workers**.

- **Live site:** https://tidewritten.gcspace.xyz/
- **Alias:** https://www.tidewritten.gcspace.xyz (redirects to the canonical hostname)
- **Repository:** https://github.com/GamerCr4cked/Tidewritten
- **Production Worker:** `tidewritten`
- **Runtime:** Node.js 22+, Astro static output

## Development

```sh
npm ci
npm run dev
```

## Validation and build

```sh
npm run audit:content
npm run check
npm run build
node scripts/verify-build.mjs
npm run test:e2e
```

Run `npx playwright install chromium` once before the browser tests. The E2E suite starts Astro's preview server automatically unless `BASE_URL` is supplied.

## Content

Published editions live exclusively in `src/content/editions/`:

- `en/` — English
- `hinglish/` — Romanized Hindi
- `banglish/` — Romanized Bangla

Each edition is an HTML document with YAML front matter. English editions define canonical volume URLs; translations reference them through `translation_of`. Astro generates the routes at build time. The reader changes language without changing the canonical URL and stores language choice separately for each volume.

Story text, titles, chapter headings, character names, and translations are production content. Technical maintenance must not rewrite them incidentally.

## Technology

| Concern | Implementation |
| --- | --- |
| Application | Astro static site |
| Language | TypeScript and browser-native JavaScript |
| Styling | Tailwind CSS 4 plus focused custom CSS |
| Metadata | YAML front matter parsed with `gray-matter` |
| Hosting | Cloudflare Workers Static Assets |
| CI/CD | GitHub Actions, Playwright, Wrangler |

## Repository structure

```text
.
├── .github/workflows/  # CI, preview, and production deployment
├── bin/                # Non-production legacy material and source snapshots
├── docs/               # Current architecture, deployment, and project guidance
├── public/             # Static assets and response headers copied to dist
├── scripts/            # Content audit and build verification
├── src/
│   ├── content/        # Published editions and page data
│   ├── layouts/        # Shared site and reader layouts
│   ├── lib/            # Catalogue and content utilities
│   ├── pages/          # Astro routes
│   ├── scripts/        # Browser-side application features
│   └── styles/         # Tailwind entry points and specialized styles
├── tests/e2e/          # Playwright acceptance tests
├── astro.config.mjs
├── package.json
├── package-lock.json
├── tsconfig.json
└── wrangler.jsonc
```

### Archive boundary

`bin/` is excluded from the Astro build and is not a source of published pages or editions. It contains old Jekyll pages/layouts, pre-migration story and translation files, and historical planning material retained only as a reference. Do not add new production content there.

## Deployment

Pushes to `main` run the production pipeline: install the lockfile-defined dependencies, audit content, type-check, build, verify generated routes, run Playwright, deploy with Wrangler, and check the canonical production hostname.

Pull requests run validation and, where configured, an isolated Cloudflare preview deployment.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Deployment and rollback](docs/DEPLOYMENT.md)
- [Migration record](docs/MIGRATION.md)
- [Project guidelines](docs/PROJECT_GUIDELINES.md)
