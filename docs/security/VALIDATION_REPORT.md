# Security validation report

Validation used local Node 24, PostgreSQL 16, Chromium 156 and synthetic accounts/data. Runtime HTTP tests used the production standalone build and a restricted web role. The worker DB regression used the worker role with a mocked provider. No live application, Garmin account, or production database was accessed.

| Check | Command and result |
|---|---|
| Build and static checks | `npm ci`, `npm run db:generate`, `npm run lint`, `npm run typecheck` and `npm run build` passed. npm reported existing peer warnings for ESLint tooling. |
| PostgreSQL migration, unit and worker | `npm run db:migrate` and the repeat run passed. `node --test tests/auth-db.test.mjs tests/garmin.test.mjs tests/garmin-db.test.mjs tests/garmin-container.test.mjs tests/calendar.test.mjs tests/redesign.test.mjs tests/sharing-migration.test.mjs tests/viewer-migration.test.mjs tests/security-migration.test.mjs` covered fresh and populated state, worker roles, provider quotas and retry, byte limits, cursor preservation and supervisor behavior. The final suite contains 31 tests. |
| HTTP authorization and application | `node tests/auth-http.test.mjs`, `node tests/mvp-http.test.mjs`, `node tests/viewer-http.test.mjs` and `node tests/garmin-http.test.mjs` passed on synthetic fixtures. Checked both logout paths, invalidated sessions, independent sessions, absolute expiry, rate isolation, role grants, cross-athlete isolation, owner-only FIT and Garmin command integrity. |
| Chromium and private browser state | `node tests/garmin-http.test.mjs` with `V3_BROWSER_CHECKS=true`, Playwright, Chromium, axe and a disposable service-worker copy passed. Eight widths, 96 V3 screen/viewport assertions, 12 mobile axe scans, worker update, offline fallback, stale app cache removal, logout across tabs and account switching. `node tests/redesign-error-http.test.mjs` verified redacted DB errors and successful retry without a full reload. |
| Probes | Authenticated local readiness 200, anonymous readiness 404 and unavailable DB readiness 503 in 112 ms. Liveness 200 with the failed DB connection. |
| Operator tools | Fresh and repeated migrations, `npm run check:db`, `scripts/provision-users.mjs`, `scripts/provision-viewer.mjs` and `scripts/reset-password.mjs` passed on an independent disposable database. Verified three provision events and one reset event. |
| Dependencies and source | `npm audit --json` and `npm audit --omit=dev --json` reported zero advisories. `git diff --check` and a fully redacted Gitleaks scan of branch commits both passed, with zero secret detections. |
| Container build and CI | The Cloud Docker build reached `npm ci` but exhausted its shared storage. GitHub Actions validates the web, worker and operator image builds, runtime role checks, degraded readiness, scheduler start/restart/stop and operator verification. See the [PR check results](https://github.com/yashar-moghadam-nejad/Athlete-os/pull/64/checks). |

## Performance

Ran `node tests/redesign-performance.test.mjs` against standalone builds using synthetic 400-day HRV history, 7,300 activity entries and 20,000 original FIT samples. The same fixture and browser asserted the original sample pages and the full chart. The staging reference was `99b8d18`. Two reference runs were compared with the final timing pass. The release build uses a restricted web role. The baseline uses the disposable admin role and the same PostgreSQL instance and fixture scale.

| Scenario | Staging reference range | Release run |
|---|---:|---:|
| Dashboard, warm HTTP median | 49–56 ms | 63 ms |
| Activity history, warm HTTP median | 43–48 ms | 54 ms |
| Annual HRV, warm HTTP median | 68–77 ms | 70 ms |
| Annual HRV, Chromium chart and input | 528–548 ms | 560 ms |
| Original FIT sample page, warm HTTP median | 136–160 ms | 109 ms |
| 20,000-sample FIT chart and input | 627–766 ms | 618 ms |

The annual HRV prototype initially took 120–134 ms. Reusing the formatted dates across chart series reduced duplicate work and the final pass fell within the staging range. The final HRV chart retained 245 marks. The FIT chart retained 1,036 marks and the fixture confirmed 200 original-sample pages. The small dashboard and history differences measured here do not establish a sustained regression. Local timings do not characterize hosted CPU, database pool contention or performance during live backfill.

## Live verification limits

Live Darkube bindings, effective production grants/TLS and standby capacity, secret rotation and old replica cleanup, provider terms and real payload sizes, backup history/restore and security-log retention/alerts need owner evidence. [Owner infrastructure verification](INFRASTRUCTURE_VERIFICATION.md)
