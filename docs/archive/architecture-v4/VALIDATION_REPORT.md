# Validation report

Baseline staging `5b676e5`; V4 application tree as pushed in `90d576e`, with later Docker context, documentation and CI-only adjustments. See [PR #53 checks](https://github.com/yashar-moghadam-nejad/Athlete-os/pull/53/checks) for exact workflow runs.

| Check | Staging | V4 |
|---|---|---|
| npm exact install / Prisma generate | Pass, existing ESLint plugins declare a narrower peer range | Same exact dependency tree and generator |
| `npm run lint` | Pass with two warnings | Pass, zero warnings |
| `npm run typecheck` | Pass | Pass |
| Clean production standalone `npm run build` | Pass | Pass |
| `prisma migrate deploy`, `npm run check:db` | Seven migrations applied and connectivity passed | Seven present; clean DB migration succeeded and rerun no pending migrations |
| Calendar, redesign, sharing/viewer migrations, auth DB, Garmin and supervisor | 26 passed | 27 passed, zero failed/skipped. Includes FIT duplicate timestamps, signed values, gaps and invalid timestamp regression. |
| Auth HTTP | Pass | Login, temporary password, rotation/version, logout, anonymous and revoked assignment routes passed |
| MVP HTTP | Pass | Race goal concurrency, completion, authorized CRUD scenarios, Coach revocation/regrant, body form/reads and retired training routes passed |
| Viewer HTTP | Pass | Username/email, scoped reads, cross-athlete isolation, stale grants, revocation and rejected mutations passed |
| Garmin HTTP | Pass | Scoped dashboards, legacy routes, search/filters, other-sport fallback, original FIT hash/download and authorization passed |
| Chromium / axe | Pass | 160 specialist and 96 V3 route/viewport checks, 32 mobile axe scans, eight widths from 320 to 1920 px, keyboard/touch interactions, zero reported violations |
| PWA | Pass | Chromium installability, offline fallback, safe update, logout cache and same-browser account switching passed |
| Error retry | Pass | DB permission failure produced localized redacted error; Retry refetched successfully |
| Performance | Recorded | 400-day HRV, 7,300 activities, 20,000 samples and page 2 of 200 validated; [comparison](PERFORMANCE_COMPARISON.md) |
| Backup/restore | — | Two disposable logical restores; verified three roles, one active Coach, no Viewer grants at provision, migrations, folder-independent FIT hash/link, original sample precision, body and race records |
| Audit | Zero production advisories; one low full-lockfile advisory | Same. `minimatch` development advisory [GHSA-3924-r96c-gp9w](https://github.com/advisories/GHSA-3924-r96c-gp9w), no high/critical findings. |
| GitHub Actions | Staging baseline revalidated locally | Initial PR CI built the image and passed web/scheduler tests, then ran both provisioners. Final assertion failed because shell quoting stripped the username string; fixed in `fc269aa` using an SQL parameter, verified locally against the synthetic operator DB. The [corrected CI run](https://github.com/yashar-moghadam-nejad/Athlete-os/actions/runs/47558867598) passed all steps, including repeat migrations, both provisioners and the Viewer grant assertion. The [dependency audit](https://github.com/yashar-moghadam-nejad/Athlete-os/actions/runs/47558867592) passed. |

Validation commands: `npm ci`, `npm run db:generate`, `npm run db:migrate`, `npm run check:db`, `npm run lint`, `npm run typecheck`, `npm run build`, the eight-file Node test suite and the six HTTP/browser suites from the [development guide](../../development/DEVELOPMENT.md), `npm audit --omit=dev --audit-level=high`, `npm audit --package-lock-only --audit-level=high`, `docker compose --env-file .env.example config --quiet`, and `git diff --check`. The branch diff preserves the Prisma schema and all migration bytes. All current local Markdown paths were checked. Pattern scan found no added private-key markers or common credential tokens. No hosted credentials or live datasets were used.

The worker DB suite covers fencing, repeated/malformed revisions, retry and backfill recovery and content-addressed FIT. Local operator invocation without key/terms returned its expected `disabled_or_terms_pending` guard with zero jobs. Hosted Garmin connection, actual rate limits and data availability, live Darkube configuration and resource contention, and physical iOS/Android installation remain unverified.
