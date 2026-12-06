# Validation record

All data used here is generated in the isolated `athlete_os_test` database. Local test credentials are random and stored only in ignored environment files or process memory. No live Garmin credentials, service, athlete records or production database were used.

## Commands and outcomes

| Check | Command | Result |
|---|---|---|
| Exact dependency install | `npm ci` | Pass; existing ESLint peer-range warnings |
| Prisma client | `npm run db:generate` | Pass |
| Clean isolated migration | `npm run db:migrate` | Pass, including additive sharing migration |
| Lint | `npm run lint` | Pass: zero errors, two existing warnings |
| Type checking | `npm run typecheck` | Pass |
| Production compilation | `npm run build` | Pass |
| Unit/database/supervisor suite | Command below | 25 passed, zero skipped/failed |
| Authentication HTTP | `node --env-file=.env tests/auth-http.test.mjs` | Pass |
| Race/body HTTP workflows | `node --env-file=.env tests/mvp-http.test.mjs` | Pass |
| Garmin/sharing/isolation HTTP | `node --env-file=.env tests/garmin-http.test.mjs` | Pass |
| Responsive/accessibility browser suite | Garmin HTTP suite with browser environment below | Pass: 20 views × 8 widths; no axe violations on tested 390px pages |
| Failure/retry browser regression | `node --env-file=.env tests/redesign-error-http.test.mjs` with browser environment | Pass: redacted DB-read error and Retry refetch without reload |
| Large-data browser regression | `node --env-file=.env tests/redesign-performance.test.mjs` with browser environment | Pass: 400-day fixture, 20,000 FIT samples, bounded SVG marks, original-sample pagination |
| Production dependency audit | `npm audit --omit=dev --json` | Zero known vulnerabilities |
| Full lockfile audit | `npm audit --package-lock-only --audit-level=high --json` | Zero moderate/high/critical; one existing low minimatch advisory |
| Patch integrity | `git diff --check` | Pass |

Unit/database command:

```sh
node --env-file=.env --test \
  tests/calendar.test.mjs tests/redesign.test.mjs \
  tests/sharing-migration.test.mjs tests/auth-db.test.mjs \
  tests/garmin.test.mjs tests/garmin-db.test.mjs \
  tests/garmin-container.test.mjs
```

The existing warnings are `import/no-anonymous-default-export` in `postcss.config.mjs` and an unused `Values` import in `features/body/paper-form.tsx`. Package versions/lockfile were left unchanged.

## Browser setup and reproducibility

Use an isolated PostgreSQL database named **athlete_os_test**, apply migrations, generate Prisma and start the production build on localhost:3000. No Garmin worker should be configured. Install browser test tools outside the application or use a CI-provided installation. This run used Playwright 1.65.2, system Chromium and axe-core 4.11.0.

```sh
export GARMIN_PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs
export GARMIN_CHROMIUM_PATH=/absolute/path/to/chromium
export REDESIGN_AXE=/absolute/path/to/axe-core/axe.min.js
export REDESIGN_SCREENSHOTS=/absolute/path/to/output
node --env-file=.env tests/garmin-http.test.mjs
node --env-file=.env tests/redesign-error-http.test.mjs
node --env-file=.env tests/redesign-performance.test.mjs
```

Run the stress fixture separately from the responsive sweep to avoid competing for browser/Node resources. The error test starts a temporary local app on port 3001 and uses an isolated, temporary database role with denied read permission; it restores permissions, drops the role and cleans its fixture. The performance test deletes only its synthetic records.

Widths: **320, 360, 390, 430, 768, 1024, 1440, 1920** CSS pixels. Views include dashboard, health, sleep, HRV, performance, activity history, raw detail, all four sport summaries, FIT chart/laps, body overview/trends/comparison/history/new form, competitions and settings. Assertions verify RTL, no page overflow, font availability, mobile navigation, unique heading, modal Escape and HRV control/tab behavior. Axe runs WCAG 2 A/AA, 2.1 AA and 2.2 AA tags at 390px.

## Measured performance

After correcting the client payload regression, an isolated 390px Chromium run measured:

| View | Fixture | Time to chart interaction | Rendered point marks |
|---|---|---:|---:|
| Annual HRV | 400 stored days, selected Persian year | 686 ms | 244 |
| FIT activity charts | 20,000 timestamped source samples | 4,675 ms | 1,036 across charts |

The FIT original-samples link and second 100-row page were verified. These are local synthetic measurements, not a production performance SLA. The first implementation timed out at 30 seconds; the final implementation samples for display on the server, omits unsupported series and retains complete source access through scoped pagination.

## Visual evidence

All screenshots show isolated synthetic fixtures. Screenshots are evidence only; no fixture values are embedded in production components.

- [Desktop dashboard](screenshots/dashboard-desktop.png)
- [Mobile dashboard](screenshots/dashboard-mobile.png)
- [Mobile running detail](screenshots/running-mobile.png)
- [Desktop recovery](screenshots/recovery-desktop.png)

Visual review led to a two-column desktop training/activity layout, compact body/race summaries, readable body-form labels, keyboard-scrollable tables and bounded long-range charts.

## Self-audit corrections

1. Removed global loading boundary because it streamed protected not-found/redirect responses as HTTP 200; skeletons remain inside authorized views.
2. Preserved Persian six-month anchors when navigating periods and switching recovery tabs.
3. Fixed scroll-region keyboard access and body-form contrast reported by axe.
4. Fixed error Retry to refetch server components, verified with a real isolated DB permission failure.
5. Removed repeated featured competition and reduced dashboard vertical space.
6. Added server-side visual sampling and explicit original-sample pagination after the long FIT timeout.
7. Restored nulls-last recent-activity ordering and independent limits per performance metric, so one sport's data cannot crowd out another sport's latest observation.

## Practical verification limits

No live synchronization was paused, resumed or observed. Unchanged ingestion code plus regression tests provide compatibility evidence. No production deployment or merge occurred. Docker image build/smoke remains in the existing GitHub validation workflow; local validation used the production Next build. Automated accessibility checks and keyboard tests do not constitute a full assistive-device certification.
