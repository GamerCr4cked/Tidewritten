# Tidewritten — maintenance status

## Platform migration

- [x] Migrate Jekyll pages and layouts to Astro.
- [x] Move published English, Hinglish, and Banglish editions into the active Astro content tree.
- [x] Preserve canonical English volume routes and in-place language switching.
- [x] Preserve browser-local reading, bookshelf, preferences, and statistics contracts.
- [x] Deploy static output to Cloudflare Workers Static Assets.
- [x] Add content, build-output, and Playwright validation.
- [x] Complete Tailwind CSS 4 integration and utility migration.
- [x] Consolidate site styles and remove confirmed-unused duplicate/intermediate files.
- [x] Verify the merged production deployment and canonical-host smoke check.

## Ongoing maintenance

- [ ] Keep README, architecture, deployment, and project instructions aligned with actual implementation.
- [ ] Add or update browser tests whenever reader, language, bookshelf, or storage behavior changes.
- [ ] Audit new edition front matter, canonical routes, translation references, chapter IDs, and cover paths before publication.
- [ ] Preserve all browser storage keys unless a versioned migration is included.
- [ ] Review accessibility and mobile behavior when page structure or reader controls change.
- [ ] Keep the production Worker and DNS configuration unchanged during feature-branch work.
- [ ] Review archived Jekyll-era files before any deletion or relocation; preserve source manuscripts and QA history.

## Known follow-up checks

- [ ] Confirm in repository settings whether the unused default GitHub Pages `github.io` endpoint should be unpublished. This is separate from the active Cloudflare production site.
- [ ] Decide whether Cloudflare Worker logs/traces should be enabled for operational debugging; they are currently disabled.
