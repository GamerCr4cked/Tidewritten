# Tidewritten 2.0

Tidewritten is being transferred from Jekyll/GitHub Pages to Astro + TypeScript on Cloudflare Workers Static Assets.

**This is a technology-only migration, not a redesign.** The original site on `main` is the visual and behavioral source of truth. The migrated site must retain the original pages, reader layout, controls, typography, colours, artwork, responsive behavior, animations, and interactions. Any design changes belong to a separate phase and require a separate request.

**Migration status:** the Astro + TypeScript migration is merged into `main` and deployed to the Cloudflare Worker `tidewritten`. The Tailwind CSS 4 styling migration is in progress on `refactor/tailwind-css-4`; production remains unchanged until the full visual and behavior checks pass. The canonical hostname `tidewritten.gcr4cked.dpdns.org` is attached to that production Worker, and its custom-hostname smoke test passed. The GitHub Pages `CNAME` file has been removed; GitHub Pages hosting itself may still be enabled on the default `github.io` address until it is unpublished in repository settings.

## Technology

- Astro static-site generation
- Tailwind CSS 4 utilities and theme tokens via `@tailwindcss/vite`
- TypeScript browser modules
- gray-matter for existing YAML front matter
- Cloudflare Workers Static Assets for edge delivery
- GitHub Actions for validation and preview deployment

## Styling architecture

Tailwind CSS 4 is the primary styling system for migrated page and component UI. The existing Tidewritten palette and type families are exposed as Tailwind theme tokens in `src/styles/tokens.css`. Site and reader styles are compiled separately. Remaining specialized CSS is isolated in a lower-priority `legacy` cascade layer; shared navigation, page layouts, cards, forms, statistics, bookshelf UI, and reader shell are being migrated to utilities. Story typography, cover artwork, pseudo-element illustration, and animation treatments remain custom CSS where that is the clearer implementation. The former 111.6 KB site stylesheet has been reduced to a 40.5 KB curated file.

## Technology mapping

- Jekyll layouts and page rendering → Astro layouts and routes.
- Liquid metadata and loops → typed catalogue data and Astro rendering.
- The site stylesheet is curated into `src/styles/legacy-site.css` and isolated in the `legacy` cascade layer; redundant legacy page styles and duplicate public copies have been removed.
- Reader-specific presentation is isolated in `src/styles/legacy-reader.css` and loaded through the separate reader entry stylesheet.
- Library-only visual treatments remain in `src/styles/legacy-library.css`, also isolated in the `legacy` layer and loaded only by the Library route.
- Browser-side behavior → TypeScript ports that preserve the original interaction contracts.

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

The original English, Hinglish, and Banglish HTML edition files are kept as source content under `src/content/editions/`. Their front matter and chapter body are retained. Astro builds one static route for each edition, and the reader loads alternate language editions in place while keeping the canonical English URL.

## Preservation requirements

- Do not rewrite story prose, translations, titles, chapter headings, or character names as part of the framework migration.
- Keep every published edition, public permalink, legacy redirect, and chapter anchor.
- Preserve the complete original page structure and appearance; do not introduce redesigns or new visual features.
- Preserve original reader controls, menus, responsive behavior, animations, transitions, and easing.
- Keep local browser-storage keys and data contracts compatible.
- Keep per-volume language memory and canonical volume identity.
- Keep production hosting and DNS unchanged until all acceptance checks pass and the owner explicitly approves cutover.

See [docs/MIGRATION.md](docs/MIGRATION.md) for the parity checklist and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for preview, cutover, and rollback procedures.
