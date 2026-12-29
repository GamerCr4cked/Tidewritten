# Tidewritten URL Structure Redesign

**Status:** Implementation in progress  
**Scope:** Public route and canonical URL redesign  
**Implementation branch:** `redesign/liquid-glass-tidewritten`  
**Progress:** Root homepage and shared navigation now use `/`; the former `/home` route is retained as a permanent redirect. Remaining route, sitemap, and compatibility checks are being completed before release.

## Goals

- Replace inconsistent, file-like or legacy public URLs with a predictable route system.
- Make the site root (`/`) the canonical homepage; remove the unnecessary redirect to `/home/`.
- Preserve existing story content, reading progress, bookmarks, translation selection, and reader behavior.
- Keep old shared links working through explicit permanent redirects.
- Ensure navigation, metadata, canonical tags, sitemap, and internal links agree.

## URL conventions

- Lowercase paths.
- Hyphen-separated slugs.
- No visible `.html` or `index.html` suffixes.
- Use trailing-slash-free canonical paths, consistently enforced by Astro/Cloudflare.
- Use stable editorial slugs rather than deriving URLs from source filenames.
- Keep source-content filenames and internal asset paths independent from public routes.

## Proposed public route map

| Current / legacy route | Proposed canonical route |
|---|---|
| `/home/` | `/` |
| `/library/` | `/library` |
| `/bookshelf/` | `/bookshelf` |
| `/reading-stats/` | `/statistics` |
| `/about/` | `/about` |
| `/coming-soon/` | `/coming-soon` |
| `/book/<legacy-title-and-volume>/` | `/stories/<story-slug>/volume-<n>` |
| `/your-name-epilogue/` | `/stories/your-name-epilogue` |
| `/reading-guide/` | `/about` (the existing guide page is a legacy redirect to About) |

The story route table is illustrative, not a complete migration map. Before implementation, enumerate every currently generated public story/edition URL and assign a stable slug. English editions use `/stories/<story-slug>/volume-<n>`. Hinglish and Banglish editions use the same route with `/hinglish` or `/banglish` appended. Translation pages remain directly addressable, but their canonical tag and visible reader URL point to the English edition, matching the existing in-place language-switching model.

## Implementation plan

### Phase 1 — Route inventory
- Enumerate every route generated from `src/pages`, story catalog entries, editions, legacy pages, and sitemap entries.
- Record current URL, page purpose, story/volume/edition identity, inbound internal links, and proposed canonical URL.
- Identify collisions and ambiguous slugs before changing routes.

### Phase 2 — Canonical route implementation
- Make the existing homepage content render directly at `/`.
- Remove the root-page meta refresh and JavaScript redirect to `/home/`.
- Implement the agreed route structure using Astro file-based routes or explicit route generation.
- Keep content source files and public route slugs decoupled.
- Update all internal navigation, story cards, reader next/previous links, edition/translation switches, and metadata links.

### Phase 3 — Legacy compatibility
- Add one-to-one permanent redirects (301/308) from every old public route to its exact new canonical equivalent.
- Avoid redirect chains and broad catch-all redirects.
- Preserve query parameters only where they are meaningful and safe.
- Do not redirect unrelated or unknown paths to the homepage; retain a useful 404.

### Phase 4 — SEO and discovery
- Update canonical tags to the new absolute URLs.
- Regenerate `sitemap.xml` with canonical URLs only.
- Update robots metadata and internal link references where needed.
- Ensure each story/edition page has a unique title and canonical identity.
- Remove legacy URLs from navigation and structured metadata.

### Phase 5 — State and compatibility QA
- Verify the existing reader, language switching, bookshelf, history, and statistics features still work with the new canonical URLs.
- No browser-storage migration is required: the redesigned routes are being implemented before public launch, so no published-user data exists to migrate.
- Test direct navigation, refresh, back/forward, deep links, mobile navigation, and reader navigation.
- Test every old URL redirect and verify it reaches the intended page in one hop.

### Phase 6 — Release
- Run Astro validation, type checks, and the existing Playwright E2E suite.
- Add route inventory and redirect tests.
- Deploy to preview first; verify the complete route matrix.
- Deploy production only after preview checks pass. Do not deploy production as part of this pull request.

## Acceptance criteria

- `/` serves the homepage directly with no redirect to `/home/`.
- Every public page has one stable, lowercase canonical URL.
- Every old public URL either redirects to its exact replacement or intentionally remains supported; retired placeholder pages redirect to their existing destination.
- No redirect loops or chains.
- Sitemap and canonical tags contain only the new canonical route set.
- Story editions and translations remain distinct and reachable.
- Reader state and navigation remain intact.
- Existing validation and E2E tests pass, with new route/redirect coverage.

## Out of scope

- Rewriting story content or translation data.
- Redesigning the visual system.
- Removing legacy source files that are still required for content generation.
- Changing authentication or introducing a backend.
- Any claim that URL cleanup will resolve the separate Google Safe Browsing warning. That warning must be investigated independently.

## Safety and release note

This document records the intended plan only. No routes, redirects, content, deployment settings, or production resources are changed by adding this document.
