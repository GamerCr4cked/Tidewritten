# Cloudflare deployment

## Production target

Tidewritten is served by Cloudflare Workers Static Assets. GitHub remains the source repository and validation platform; it is not the intended production host.

- Production Worker: `tidewritten`
- Production hostname: `https://tidewritten.gcr4cked.dpdns.org/`
- Cloudflare zone: `gcr4cked.dpdns.org`
- Static build output: `dist/`
- Wrangler configuration: `wrangler.jsonc`

The production Worker is deployed from `main` by `.github/workflows/deploy-production.yml`. The workflow audits story content, type-checks, builds the site, verifies generated routes, runs Playwright acceptance tests, deploys the Worker, and checks the production hostname.

## Current cutover state

- [x] Astro migration merged into `main`.
- [x] Dedicated production Worker `tidewritten` created and deployed.
- [x] Canonical hostname attached to the production Worker.
- [x] Cloudflare-managed DNS record created for the Worker hostname.
- [x] Main-branch production workflow created.
- [x] Build, content audit, type-check, route verification, and browser tests passed in the first production workflow run.
- [x] Final smoke test against the custom hostname passed in GitHub Actions.
- [x] Remove the root `CNAME` file from `main` after the production hostname passed verification.
- [ ] Unpublish GitHub Pages hosting in repository settings if the default `github.io` site is no longer wanted.

The GitHub Pages custom-domain file has been removed. GitHub Pages itself may still serve the repository at its default `github.io` URL until it is unpublished in repository settings. Do not delete the GitHub repository or disable source control.

## Preview Worker

The isolated preview Worker remains available at:

`https://tidewritten-migration-preview.gamercr4cked.workers.dev`

It is separate from the production Worker and should not receive production custom-domain traffic.

## Build and deployment

Requires Node.js 22 or newer.

```sh
npm ci
npm run audit:content
npm run check
npm run build
node scripts/verify-build.mjs
npx playwright install chromium
npm run test:e2e
npx wrangler@4 deploy
```

The GitHub Actions workflow runs the same validation and deployment sequence automatically on pushes to `main`.

## Rollback

The original GitHub Pages deployment is being kept temporarily until the production hostname has passed its final smoke test. If a production deployment fails, use the previous Cloudflare Worker version or restore the previous GitHub Pages DNS target as a deliberate rollback. Do not change DNS casually; verify the active deployment first.
