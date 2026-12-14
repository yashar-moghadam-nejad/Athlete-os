# Reproduce the isolated benchmark

Use Node.js 24 and PostgreSQL 16 at a loopback address. Create a fresh disposable `athlete_os_test` database. Run these steps from the repository root with no real secrets or Garmin scheduler process present.

```sh
npm ci
npm run db:generate
export DATABASE_URL='postgresql://postgres@127.0.0.1:5432/athlete_os_test'
export AUTH_URL='http://localhost:3000' AUTH_TRUST_HOST=true GARMIN_SCHEDULER_ENABLED=false
export AUTH_SECRET=$(node -e 'console.log(require("node:crypto").randomBytes(32).toString("hex"))')
npm run db:migrate
NEXT_TELEMETRY_DISABLED=1 TOKIO_WORKER_THREADS=1 RAYON_NUM_THREADS=1 npm run build
cp -a public .next/standalone/
cp -a .next/static .next/standalone/.next/
HOSTNAME=127.0.0.1 PORT=3000 node .next/standalone/server.js
```

In another shell sharing the same loopback network, export the same non-secret runtime settings and supply a scratch tools directory and a Chromium executable. Playwright and axe live outside application dependencies. This suite signs through actual UI and performs create/edit on its own synthetic fixture. Preserve only sanitized captures and summaries. Dispose of the database after use.

```sh
export GARMIN_PLAYWRIGHT_MODULE=/absolute/tools/node_modules/playwright/index.mjs
export GARMIN_CHROMIUM_PATH=/absolute/path/to/chromium
export REDESIGN_AXE=/absolute/tools/node_modules/axe-core/axe.min.js
export AOS_UX_OUTPUT=$(mktemp -d)
node tests/ui-ux-audit/browser.mjs
```

The database URL, test database name, launch origin, disabled worker and absent provider key are checked before seeding. Use an independently verified fresh cluster at that address. The suite does not remove any database; use the lifecycle of the disposable cluster. `AOS_UX_BROWSER=webkit` selects Playwright WebKit if installed. Existing regression suites `tests/garmin-http.test.mjs` (with `V3_BROWSER_CHECKS=true`), `tests/viewer-http.test.mjs`, and `tests/redesign-error-http.test.mjs` provide independent evidence. Review test outputs for harness errors. A `NOT TESTED` harness outcome is not evidence that the baseline behavior failed. The Playwright script records artifacts to the explicitly supplied scratch path.
