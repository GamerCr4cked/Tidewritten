# Cloudflare deployment

## Target

The migrated site uses Cloudflare Workers Static Assets. GitHub remains the source repository and validation platform. The current GitHub Pages website remains the production rollback until the new Worker and custom hostname pass acceptance checks.

## Current DNS state

The canonical hostname `tidewritten.gcr4cked.dpdns.org` currently has a DNS-only CNAME pointing to `gamercr4cked.github.io`. Do not replace it during preview testing. Production DNS changes are a separate cutover step after the preview passes.

## Preview Worker

The preview workflow deploys a separate Worker named `tidewritten-migration-preview`. It does not change the existing website or attach the canonical hostname.

Before running the workflow, add these repository Actions secrets:

- `CLOUDFLARE_API_TOKEN` — an account-scoped Cloudflare API token with Workers Scripts Write permission.
- `CLOUDFLARE_ACCOUNT_ID` — the Cloudflare account identifier.

Never paste the token into chat or commit it to the repository. Create the token in Cloudflare, then add it under GitHub repository Settings → Secrets and variables → Actions.

To deploy the preview:
1. Open the repository's Actions tab.
2. Select **Tidewritten Cloudflare preview**.
3. Run it against the `migration/astro-cloudflare` branch.
4. Enable the confirmation checkbox and start the workflow.
5. Open the workers.dev URL printed by the deployment step and run the browser acceptance checklist.

The preview workflow runs the content audit, Astro/TypeScript checks, static output verification, and Playwright browser tests before deploying.

## Build contract

- Node.js 22+
- Install: `npm ci`
- Content audit: `npm run audit:content`
- Type-check: `npm run check`
- Build: `npm run build`
- Browser acceptance: `npm run test:e2e`
- Static output: `dist/`
- Cloudflare CLI: pinned in `package.json`; deploy command: `cf deploy ./dist`

## Production cutover gates

- [ ] All 56 editions and all covers are present.
- [ ] All original story permalinks resolve.
- [ ] English, Hinglish, and Banglish switching works in place and leaves the canonical URL unchanged.
- [ ] Per-volume language memory survives refresh and navigation.
- [ ] Legacy bookshelf, reading progress, and reader preferences are retained.
- [ ] Statistics, completion thresholds, and reset behavior pass browser tests.
- [ ] Home, Library, volume chooser, Bookshelf, About, and redirects pass keyboard/mobile checks.
- [ ] Cloudflare preview Worker is reachable and verified.
- [ ] Custom hostname DNS and TLS are verified before attachment.
- [ ] Existing GitHub Pages production remains available until the cutover is approved.

## Production cutover

After acceptance, create/attach the production Worker custom domain `tidewritten.gcr4cked.dpdns.org`. This will replace the current CNAME target. Do not make that DNS change until the preview has been verified and the production cutover is explicitly approved.

## Rollback

Keep the original Jekyll branch and GitHub Pages deployment intact until the Cloudflare site is verified. If the Worker fails acceptance, leave the current canonical hostname on the old deployment and fix the migration branch.
