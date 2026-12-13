# Tidewritten 2.0

Tidewritten 2.0 is being migrated from Jekyll to Astro + TypeScript. The target hosting platform is Cloudflare Workers Static Assets; GitHub remains the source-control and review platform.

**Migration status:** implementation is in progress on the `migration/astro-cloudflare` branch. Production cutover is blocked until the route, content, browser-storage, accessibility, and Cloudflare preview checks pass. Cloudflare preview uses a separate Worker; the current canonical hostname is not changed by preview deployments.

## Technology

- Astro static-site generation
- TypeScript browser modules
- gray-matter for existing YAML front matter
- Cloudflare Workers Static Assets for edge delivery
- GitHub Actions for validation

## Local development

Requires Node.js 22 or newer.

```sh
npm install
npm run dev
npm run check
npm run audit:content
npm run build
npm run test:e2e
npm run preview
```

Build output: `dist/`.

## Content model

The original English, Hinglish, and Banglish HTML edition files are kept as source content under `src/content/editions/`. Playwright exercises the primary reader, language, bookshelf, statistics, and routing flows; the bookshelf re-reads browser storage when the page opens. Their front matter and chapter body are retained. Astro builds one static route for each edition and the reader loads alternate language editions in place while keeping the canonical English URL.

## Preservation requirements

- Do not rewrite story prose or translations as part of framework migration.
- Keep every published edition and existing public story permalink.
- Keep local browser-storage keys and data contracts compatible.
- Preserve per-volume language memory and canonical volume identity.
- Do not switch production hosting until route, content, storage, and browser checks pass.
