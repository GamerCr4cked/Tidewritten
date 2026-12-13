# Cloudflare deployment plan

## Target platform

Tidewritten 2.0 is a static Astro site intended for Cloudflare Workers Static Assets. GitHub remains the source repository. The migration branch must be validated before the custom hostname is attached.

## Build contract

- Node.js 22
- Install: npm install
- Type-check: npm run check
- Build: npm run build
- Output directory: dist/

## Deployment gates

- [ ] GitHub validation workflow passes from a clean install.
- [ ] All existing story routes are present in the static output.
- [ ] All 56 editions and all cover assets are present.
- [ ] Reader switching works in-place and keeps the canonical English URL.
- [ ] Legacy local-storage data is read without destructive migration.
- [ ] Bookshelf, reading progress, preferences, and statistics pass browser tests.
- [ ] Mobile and desktop layouts pass rendered-browser checks.
- [ ] Cloudflare Worker preview is reachable and verified.
- [ ] Custom hostname is attached only after DNS ownership and TLS are confirmed.
- [ ] Previous GitHub Pages production remains available until cutover is approved.

## Security

The site is static and does not require application secrets. Any Cloudflare deployment token must be stored in the deployment provider's secret store, never in source control.

## Rollback

Keep the old GitHub Pages source and deployment intact until the new Cloudflare deployment has been verified. If the new host fails acceptance, leave the existing production domain unchanged and fix the migration branch.
