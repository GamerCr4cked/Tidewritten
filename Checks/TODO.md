# Tidewritten 2.0 — Migration checklist

## Migration implementation
- [x] Create Astro + TypeScript project foundation.
- [x] Move all existing story edition blobs into the new content source tree without changing their contents.
- [x] Copy cover artwork and site icon into the static public directory.
- [x] Generate static reader routes from existing story permalinks.
- [x] Add canonical metadata and localized front-matter fallback model.
- [x] Implement in-place language switching and per-volume language preference.
- [x] Port browser-local bookshelf, reading progress, reader preferences, and reading statistics.
- [x] Restore series-based Library search, filters, sorting, and volume chooser.
- [x] Restore rotating featured titles and recent reading on Home.
- [x] Add GitHub Actions build validation.

## Verification still required
- [ ] Run clean dependency installation, Astro type checks, and static build.
- [ ] Confirm the generated route set contains every old permalink exactly once.
- [ ] Compare all 56 source edition blobs with their migrated content blobs.
- [ ] Verify every chapter heading ID and chapter order.
- [ ] Test English, Hinglish, and Banglish switching; URL must remain canonical.
- [ ] Test language preference persistence independently per volume.
- [ ] Test reading progress resume and local history.
- [ ] Test bookshelf compatibility using a legacy v1 browser-storage fixture.
- [ ] Test reader preference compatibility and theme/accent contrast.
- [ ] Test active reading time, chapter completion thresholds, volume completion, and stats reset.
- [ ] Test Library filtering, sorting, status classification, single-volume direct open, and dialog focus restoration.
- [ ] Test all cover paths, fallback behavior, and optional presentation metadata.
- [ ] Test Home rotation, reduced-motion behavior, and recent history.
- [ ] Check keyboard accessibility, mobile layouts, and 404 behavior.
- [ ] Verify Cloudflare preview, canonical host, TLS, and redirects.
- [ ] Attach the production hostname only after all acceptance tests pass.

## Production cutover
- [ ] Confirm the Cloudflare Worker serves the full static build.
- [ ] Confirm the existing GitHub Pages site remains available as rollback.
- [ ] Update the canonical domain and repository documentation after cutover.
- [ ] Remove obsolete Jekyll source only after the Astro build is the verified production source.
- [ ] Freeze site features; future changes should primarily be story uploads and translation updates.
