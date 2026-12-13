# Jekyll to Astro migration record

## Invariants
1. Every published English, Hinglish, and Banglish edition remains available.
2. Existing public permalinks remain unchanged.
3. Story prose and translation text remain unchanged during the initial migration.
4. Cover art and site icon are retained.
5. Browser data remains readable under the original local-storage keys.
6. The old production deployment remains available until acceptance tests pass.

## Storage contracts
- tidewritten-personal-bookshelf-v1: statuses and favorites keyed by canonical volume path.
- tidewritten-reading-progress-v1: last position, volume, chapter and scroll offset.
- tidewritten-reader-preferences-v1: reader theme, accent, line spacing and width.
- tidewritten-reader-size: reader text size.
- tidewritten-reading-stats-v1: active time, chapter/volume completion and daily activity.
- readingHistory: recently opened editions.
- theme: global appearance preference.

## Acceptance checklist
- [ ] Build from a clean dependency install.
- [ ] Verify every edition permalink and chapter anchor.
- [ ] Compare migrated story content with source files.
- [ ] Verify language switching and edition availability.
- [ ] Test bookshelf and progress with real legacy browser data.
- [ ] Test chapter tracking, reading-time accounting, and statistics.
- [ ] Check mobile, keyboard, reduced-motion, and colour contrast behavior.
- [ ] Verify Cloudflare preview and custom-domain routing before cutover.