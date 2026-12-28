# Cloudflare deployment

## Production

The canonical hostname is `tidewritten.gcspace.xyz`; `www.tidewritten.gcspace.xyz` is configured as an alias that redirects to the canonical hostname.

The canonical hostname is `tidewritten.gcspace.xyz`; `www.tidewritten.gcspace.xyz` is configured as an alias that redirects to the canonical hostname.

- **Worker:** `tidewritten`
- **Canonical hostname:** https://tidewritten.gcspace.xyz/
- **Build output:** `dist/`
- **Configuration:** `wrangler.jsonc`
- **Deployment workflow:** `.github/workflows/deploy-production.yml`

GitHub remains the source repository and CI/CD platform. Cloudflare Workers Static Assets serves the production site. GitHub Pages is no longer the configured custom-domain production host.

The production workflow runs on pushes to `main` and manual dispatch. It installs the lockfile-defined dependencies, audits content, type-checks, builds, verifies generated routes, runs Playwright, deploys with Wrangler, and checks the canonical hostname.

The latest production deployment, including the Cloudflare static-route fix, completed successfully in [workflow run 49498963798](https://github.com/GamerCr4cked/Tidewritten/actions/runs/49498963798).

## Local deployment

Requires Node.js 22 or newer and a Wrangler-compatible Cloudflare API token/account configuration.

```sh
npm ci
npm run audit:content
npm run check
npm run build
node scripts/verify-build.mjs
npx playwright install chromium
npm run test:e2e
npx --yes wrangler@4 deploy
```

Do not run the production deploy command from a feature branch unless you intentionally mean to publish that branch's build to the production Worker. Normal changes should be validated through a pull request first.

## Pull-request previews

The Cloudflare preview workflow builds and tests the PR, then deploys it to an isolated Worker named `tidewritten-pr-<number>`. The preview hostname is:

`https://tidewritten-pr-<number>.gamercr4cked.workers.dev`

The preview is not the production Worker and must not receive the production custom hostname. Preview deployments require the repository's `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` Actions secrets. Fork-originated PRs skip the deployment job because GitHub does not expose repository secrets to untrusted fork workflows; they still receive the normal validation workflow.

A manually dispatched PR-preview workflow uses the `tidewritten-pr-manual` Worker.

## Shared manual preview

The repository also retains a separate manual static-preview target:

- Worker: `tidewritten-migration-preview`
- Configuration: `cloudflare.config.ts`
- Command: `npm run cf:deploy`
- Build prerequisite: run `npm run build` first; the command deploys the existing `dist/` directory.

This target is not production and is not used by the per-PR preview workflow. It remains available for manual preview deployment and should not be confused with the production Worker.

## Rollback

Cloudflare Worker deployments are versioned. If a release introduces a production problem:

1. Stop additional production deployments while investigating.
2. Open the Cloudflare dashboard and select the `tidewritten` Worker.
3. Review its deployment history and restore the last known-good version.
4. Verify the canonical hostname and the affected pages.
5. Record the incident and fix on a branch before attempting another release.

Do not delete the production Worker, remove the custom hostname, or change DNS as a first response. Prefer a Worker-version rollback.
