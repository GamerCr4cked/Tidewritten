# Tidewritten migration record

## Status: complete

The Jekyll/GitHub Pages application was migrated to Astro + TypeScript with Cloudflare Workers Static Assets. The separate Tailwind CSS 4 migration is also complete and merged into `main`.

- Astro migration: PR #94.
- Tailwind CSS 4 migration: PR #95.
- Current production Worker: `tidewritten`.
- Canonical production URL: https://tidewritten.gcr4cked.dpdns.org/
- Production deployment after the Tailwind merge: [GitHub Actions run 49258849018](https://github.com/GamerCr4cked/Tidewritten/actions/runs/49258849018).

## Preservation requirements

The migration preserved the original content and user-facing contracts:

1. Keep published English, Hinglish, and Banglish editions.
2. Keep story prose, titles, chapter headings, character names, and translation wording unchanged.
3. Preserve canonical English volume URLs and in-place edition switching.
4. Preserve per-volume language memory.
5. Preserve browser-local bookshelf, reading progress, reader preferences, reading statistics, recent history, and global theme storage contracts.
6. Preserve reader controls, responsive layouts, artwork, typography, and specialized presentation.
7. Keep static content and assets available without introducing a server-side account or database dependency.

## Technology mapping

| Previous implementation | Current implementation |
| --- | --- |
| Jekyll page/layout rendering | Astro pages and layouts |
| Liquid metadata and loops | Typed TypeScript catalogue and Astro rendering |
| Jekyll story pages | Static routes generated from `src/content/editions/` |
| Original site CSS | Curated site/reader/library styles in the Tailwind `legacy` cascade layer |
| Browser scripts | TypeScript modules and retained compatibility script where still used |
| GitHub Pages production hosting | Cloudflare Workers Static Assets |
| Manual static output | GitHub Actions validation and deployment |

## Tailwind CSS 4 phase

PR #95 completed the styling-system migration without treating it as a redesign.

- Added Tailwind CSS 4 through `@tailwindcss/vite`.
- Added theme tokens that map to the existing Tidewritten CSS variables.
- Split site and reader CSS entry points.
- Migrated shared layouts, page shells, cards, forms, controls, and reader wrappers to utilities.
- Retained custom CSS for story typography, cover artwork, decorative effects, and specialized reader presentation.
- Consolidated the former site stylesheet from approximately 111.6 KB to a curated stylesheet of approximately 40.5 KB.
- Removed duplicate public CSS copies and confirmed-unused intermediate stylesheets/scripts.

## Validation evidence

The migration PR validation and preview workflows passed. The production workflow after the merge also completed successfully, including:

- Dependency installation.
- Story content audit.
- Astro and TypeScript checks.
- Static build and generated-route verification.
- Playwright browser acceptance tests.
- Cloudflare Worker deployment.
- Production hostname smoke check.

The production run is recorded at [GitHub Actions run 49258849018](https://github.com/GamerCr4cked/Tidewritten/actions/runs/49258849018).

## Current maintenance rule

The technology migration is finished. Future work should be scoped as normal product maintenance, content publication/translation, accessibility/performance improvements, or an explicitly requested design phase. Do not reopen the migration checklist as if the Astro or Tailwind migration were still pending.
