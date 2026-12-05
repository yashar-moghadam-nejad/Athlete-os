# Athlete OS V3 validation

All local application and database checks use isolated data. The local PostgreSQL 17 container exposes the test database on loopback only. The app runs from the production Next.js standalone build on localhost, with the Garmin scheduler disabled.

## Executed checks

| Check | Result |
|---|---|
| Exact npm install and Prisma generation | Passed. Existing ESLint peer-range warnings from npm. |
| Clean Prisma deployment | Passed. All seven migrations applied to a fresh isolated database. |
| Populated upgrade | Passed. The staging migration chain was applied before adding V3, and the upgrade fixture verifies preserved IDs, hashes, session versions, coach relationships, case-insensitive duplicate rejection and collision rollback. |
| Lint | Passed with two existing warnings, in `postcss.config.mjs` and `features/body/paper-form.tsx`. |
| Type checking | Passed. |
| Production standalone build | Passed. |
| Unit, DB and container supervisor | 26 passed, zero skipped or failed. |
| Existing authentication HTTP | Passed. |
| Race and body HTTP | Passed after correcting the coach scope regression observed on the first run. |
| V3 username and Viewer HTTP | Passed. Mixed-case and alternate identifiers, provisioning, mandatory password change, generic credentials errors, unrelated account isolation, stale/concurrent updates, partial grants, direct denied mutations, revocation and restoration. |
| Dependency audit | Production audit reported zero advisories. Full lockfile reported one existing low-severity development advisory for minimatch. |
| Garmin HTTP, responsive and accessibility | Passed. 160 legacy/specialist route checks plus 96 V3 screen/viewport checks. Zero axe violations in 20 legacy and 12 V3 mobile views. |
| PWA Chromium | Passed. Persistent Chromium context reported no manifest installability errors. Registered worker, update confirmation, cache cleanup, offline fallback, online retry, logout and denied private content after account switching all passed. |
| Database read error retry | Passed. The error screen redacted the database failure, and Retry refetched server content without a manual reload. |
| 20,000 FIT samples and original pagination | Passed. FIT chart rendered and accepted input in 711 ms locally with 1,036 plotted markers. The source view retained 200 pages at 100 original records per page. The 400-day HRV fixture rendered and accepted input in 1,174 ms with 244 plotted markers in the selected Persian year. |

The FIT presentation now reuses the Tehran timestamp formatter. On the same local setup, the 20,000-sample scenario took 6,187 ms before that change and 711 ms on the final run. Sample counts and data pagination were identical. These are isolated timings.

## Reproduce the local checks

Use a PostgreSQL database named `athlete_os_test` and a private, ignored `.env` with that database URL, a random Auth.js secret, `AUTH_URL=http://localhost:3000` and `GARMIN_SCHEDULER_ENABLED=false`. Serve the production build on localhost before running HTTP and browser checks.

```sh
npm ci
npm run db:generate
npm run db:migrate
npm run lint
npm run typecheck
npm run build
node --env-file=.env --test tests/{calendar,redesign,sharing-migration,viewer-migration,auth-db,garmin,garmin-db,garmin-container}.test.mjs
node --env-file=.env tests/auth-http.test.mjs
node --env-file=.env tests/mvp-http.test.mjs
node --env-file=.env tests/viewer-http.test.mjs
npm audit --omit=dev --json
npm audit --package-lock-only --audit-level=high --json
git diff --check
```

Browser tests use Playwright 1.65.2, Chromium 156 and axe-core. Install browser tooling outside the application. Browser tests may be run independently against disposable test data. Keep the existing login throttle enabled.

```sh
export GARMIN_PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs
export GARMIN_CHROMIUM_PATH=/absolute/path/to/chromium
export REDESIGN_AXE=/absolute/path/to/axe-core/axe.min.js
export V3_BROWSER_CHECKS=true
export V3_SCREENSHOTS="$PWD/docs/redesign-v3/screenshots"
export V3_TEST_DEPLOYED_SW="$PWD/.next/standalone/public/sw.js"
node --env-file=.env tests/garmin-http.test.mjs
node --env-file=.env tests/redesign-error-http.test.mjs
node --env-file=.env tests/redesign-performance.test.mjs
```

`V3_TEST_DEPLOYED_SW` is optional and exercises worker replacement using the isolated local standalone copy. The test restores the local file at the end. Use the production runner with `public` and `.next/static` copied into `.next/standalone` as in the repository's Dockerfile.


## Screen captures and design comparison

| Approved screen | 390 CSS px | 1440 CSS px | Compared with the approved PNG and desktop HTML |
|---|---|---|---|
| Today | [Mobile](screenshots/01-today-mobile.png) | [Desktop](screenshots/01-today-desktop.png) | Chart-free briefing, health tiles, weekly and latest sections, independent VO₂ Max and primary race countdown. |
| Activities | [Mobile](screenshots/02-activities-mobile.png) | [Desktop](screenshots/02-activities-desktop.png) | Totals, quick filters, compact sport cards and explicit additional filtering. |
| Health and Recovery | [Mobile](screenshots/03-health-mobile.png) | [Desktop](screenshots/03-health-desktop.png) | Unified heading, metric chips and linked two-column mobile cards. |
| Progress | [Mobile](screenshots/04-progress-mobile.png) | [Desktop](screenshots/04-progress-desktop.png) | Dated sport cards and body section. Sport charts open from their metric cards, as required by #45. |
| More | [Mobile](screenshots/05-more-mobile.png) | [Desktop](screenshots/05-more-desktop.png) | Compact account, Garmin, race, install and logout rows. |
| Running detail | [Mobile](screenshots/06-run-mobile.png) | [Desktop](screenshots/06-run-desktop.png) | Sport summary tiles followed by tabs and expandable recorded detail. |
| Sleep | [Mobile](screenshots/07-sleep-mobile.png) | [Desktop](screenshots/07-sleep-desktop.png) | Dated score and duration state, the selected-range chart and expandable stages/history. |
| Body composition | [Mobile](screenshots/08-body-mobile.png) | [Desktop](screenshots/08-body-desktop.png) | Measurement summary, direct entry and weight trace with actual device-scoped observations. |
| Competitions | [Mobile](screenshots/09-races-mobile.png) | [Desktop](screenshots/09-races-desktop.png) | A single featured countdown, with separate management and results. |
| Settings | [Mobile](screenshots/10-settings-mobile.png) | [Desktop](screenshots/10-settings-desktop.png) | Compact account and permission panels, with owner controls available through disclosure. |
| Login | [Mobile](screenshots/11-login-mobile.png) | [Desktop](screenshots/11-login-desktop.png) | Centered branded form, one identifier field and keyboard-accessible password reveal. |
| Viewer | [Mobile](screenshots/12-viewer-mobile.png) | [Desktop](screenshots/12-viewer-desktop.png) | Shared briefing and read-only banner, with the owner sync indicator omitted. |

The approved PNGs were reviewed at their original proportions. Desktop comparison used the 12 relevant fragments from the approved HTML rendered at 1440 CSS px. Differences in card contents and page length reflect authorized data, missing states, source labels, accessible chart controls and the functional management paths. Browser screenshots use synthetic records from the isolated database.

## Browser behavior

- Viewports measured at 320, 360, 390, 430, 768, 1024, 1440 and 1920 CSS px. Checks verified RTL, five visible destinations, active state, touch target size, title and overflow. Playwright exercised keyboard range inspection and touch on a chart.
- Recovery summary appeared in 153 ms from navigation start in the isolated local run. The latest activity opened in one tap, running VO₂ Max details opened in two, and body entry opened directly from Progress. The featured race and persisted sync state were visible on Today. An activity's sport/date filters survived opening its charts and returning. The three-month health range survived switching from Sleep to HRV.
- The PWA worker waited for a user action before activating a test update. Cache Storage contained only the public offline HTML. Offline protected navigation returned the public fallback, the session API failed offline, online Retry restored access, and a Viewer signed in through the same browser profile saw only its own grant state. Browser installability used a disposable persistent Chromium profile. Chrome reported incognito as an installability blocker in the initial automated context.
- The first FIT rerun hit the existing fixed-window login throttle after repeated HTTP suites. After resetting the throttle key in the disposable database, the FIT scenario passed. The test now verifies sign-in before waiting for a chart.
- PWA installation on physical iOS/iPadOS and Android devices was not performed. Accessibility evidence covers automated axe checks and scripted keyboard/touch interactions in Chromium. Live Garmin was not accessed.
