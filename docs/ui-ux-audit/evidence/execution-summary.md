# Sanitized execution summary

Date `2026-12-14` (Tehran). Reference staging `730289bef27f616d6944d7804eca7a2a9e266f4c`. Node 24.24.0, PostgreSQL 16.16, application dependencies locked, no Garmin worker or provider credentials. All state changes were made to disposable synthetic local databases.

| Command or suite | Execution result |
|---|---|
| `npm ci`; `npm run db:generate`; `npm run db:migrate` | Passed. The full migration chain applied in each final disposable test launch (see migration filenames in baseline). npm warns about existing peer dependencies. |
| `NEXT_TELEMETRY_DISABLED=1 TOKIO_WORKER_THREADS=1 RAYON_NUM_THREADS=1 npm run build` | Passed production build, internal TypeScript compilation and route listing. |
| `npm run lint` | Exit 0. |
| `node --test tests/calendar.test.mjs tests/body-entry.test.mjs tests/redesign.test.mjs` | 17 passed, zero failed/skipped. Includes calendar and typed parsing coverage. |
| `V3_BROWSER_CHECKS=true node tests/garmin-http.test.mjs` | Garmin HTTP smoke passed including athlete, active/revoked coach, unauthenticated and cross-athlete cases. 96 responsive screen checks and 12 mobile axe scans passed. Install metadata, offline recovery, logout and account switching passed. |
| `node tests/viewer-http.test.mjs` | Passed: identity, direct denied mutations, revocation and stale grant cases. |
| `node tests/redesign-error-http.test.mjs` | Passed: DB read failure renders redacted error; after restoring synthetic test access Retry succeeds with no manual reload. Error screenshot captured with the same test and one screenshot call after its error-heading wait. |
| `node tests/ui-ux-audit/browser.mjs`, Chromium | Exit 0. 135 layout records, 35 scenario IDs, 36 type fixtures, 20 axe runs, 48 captures. Scenario statuses remain individually recorded. |
| `AOS_UX_BROWSER=webkit node tests/ui-ux-audit/browser.mjs` | Exit 0. 81 layout records, 35 scenario IDs (D08 N/A), 36 type fixtures, ten axe runs, eight captures. D06 partial due headless WebKit internal offline navigation error. |

Initial harness iterations identified a test-time format constraint and locator mismatches. These were fixed in the isolated audit fixture/runner and rerun. The final source-tree diff contains only audit paths.
