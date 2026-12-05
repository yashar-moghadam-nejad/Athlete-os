# Athlete OS V3 progress

- Staging baseline: `72dbd13c23db8522459005f6a03024ba1c3fec53` (merged PR #39).
- Approved visual references: `e2e4cf3285f52f870d37812f17fc1dfebf234154`. Inspected the original gallery and interactive HTML.
- PR #39 reported a successful production build, lint (two existing warnings), typecheck, 25 tests, 160 viewport checks and a 20,000-sample FIT regression. Local baseline: exact install, Prisma generation, lint (two existing warnings), typecheck, clean staging-schema deploy and 25 unit/database/supervisor tests passed.

## #40 — Simplify navigation and unify the mobile-first workspace

**Status** Implemented and verified locally.

**Components** AppShell, route layouts and legacy deep links.

**Passing checks** Garmin HTTP, 256 route/viewport checks, RTL nav and filtered return flows.

**Pending and blockers** No outstanding local acceptance criteria.

- [x] Five destinations on mobile, same information hierarchy on desktop; no duplicate navigation.
- [x] Old health/recovery/performance/activity links still reach equivalent authorized content.
- [x] No horizontal page overflow at 320/390/430/768/1440px; touch targets, keyboard focus and accessible labels.
- [x] User can reach detail pages and return without losing prior context.

Next action is pull-request review.

## #41 — Redesign Today dashboard as a chart-free daily briefing

**Status** Implemented and verified locally.

**Components** Today briefing, interval totals, summaries and persisted sync state.

**Passing checks** training/date unit tests, athlete/coach/Viewer HTTP, screenshot comparison and chart-free navigation assertions.

**Pending and blockers** No outstanding local acceptance criteria.

- [x] No chart components or mini-chart rendering anywhere on Today.
- [x] VO2 Max has a visually independent sports progress heading; latest activity displays only that activity.
- [x] One tap to latest activity and relevant metric detail; body and race summaries link correctly.
- [x] Weekly totals honor Tehran Saturday week, avoid child double-counting, missing values remain unknown; sync state reflects actual persisted status.
- [x] Verify athlete, coach, viewer and absent/partial data layouts without exposing unshared values.

Next action is pull-request review.

## #42 — Streamline activity history and sport-specific detail pages

**Status** Implemented and verified locally.

**Components** activity filters, return context, specialist tabs and FIT presentation.

**Passing checks** Garmin HTTP, running/cycling/swimming/strength browser views, actor isolation and 20,000-sample regression.

**Pending and blockers** No outstanding local acceptance criteria.

- [x] Filters and dates work and persist on return; list-to-detail and back are clear.
- [x] Sport-specific summaries and tabs, correct units, null-safe metrics; no empty metric-card grids.
- [x] Existing sport types, recorded detail, charts, laps and zones remain accessible; 20k FIT regression remains passing.
- [x] Viewer/coach only see granted data, no raw export/GPS unless already explicitly authorized (viewer never gets these).

Next action is pull-request review.

## #43 — Merge Health and Recovery into one metric hub

**Status** Implemented and verified locally.

**Components** combined health hub, independently scoped metrics and legacy wellness routes.

**Passing checks** Garmin and Viewer HTTP split-grant checks, missing/partial fixture coverage, shared date and HRV navigation, Sleep screenshots.

**Pending and blockers** No outstanding local acceptance criteria.

- [x] One navigation destination, no duplicated health/recovery landing pages.
- [x] Each metric opens its own details; chart axes/units, touch inspection and range state work.
- [x] Separate sharing grants enforced in UI and server even for combined page and direct URLs.
- [x] Missing/stale observations and absent personal baseline displayed accurately; calorie components not double counted.

Next action is pull-request review.

## #44 — Simplify More, competitions and account settings

**Status** Implemented and verified locally.

**Components** Progress, sports readers, body overview and scoped trends.

**Passing checks** date and units tests, body CRUD HTTP, device-aware reporting, role/isolation checks, direct body entry and sport links.

**Pending and blockers** No outstanding local acceptance criteria.

- [x] Direct, intuitive links from More, no duplicate primary race; preserve all existing race management/result functions.
- [x] Viewer has read-only races and own account controls only; no athlete account/connection/permission-management controls.
- [x] Existing coach sharing and profile workflows preserved; meaningful sync status without showing secrets.
- [x] Install entry is supported by actual PWA behavior when delivered; no fake install success.

Next action is pull-request review.

## #45 — Consolidate sports progress and body composition

**Status** Implemented and verified locally.

**Components** More, competitions, Settings and connection presentation.

**Passing checks** race/body HTTP, athlete/coach/Viewer HTTP, browser navigation and 390/1440 px captures.

**Pending and blockers** No outstanding local acceptance criteria.

- [x] Progress hub and body details follow compact approved V3 hierarchy, charts only on metric detail pages.
- [x] Existing body CRUD, history and comparison functionality preserved; direct entry available to athlete only.
- [x] Different-device comparisons respect existing rules and nulls; VO2 values are dated and sport-specific.
- [x] Coach/viewer access checked server-side; viewer cannot mutate or access unshared data.

Next action is pull-request review.

## #46 — Support login using username or email

**Status** Implemented and verified locally.

**Components** identifier lookup, login, migration and secure provisioning.

**Passing checks** clean and populated migrations, username/Viewer HTTP, existing password rotation/RBAC and persistent Chromium login.

**Pending and blockers** No outstanding local acceptance criteria.

- [x] Existing athlete/coach accounts authenticate by email and their assigned username with mixed case.
- [x] Viewer can authenticate after provisioning; duplicate/ambiguous identifiers rejected at persistence and application layers.
- [x] Wrong password/unknown identifier give equivalent safe errors; existing rate limits and authorization remain effective.
- [x] Migration tested on fresh and populated DB; document provisioning and rollback; no password reset or user creation on live DB.

Next action is pull-request review.

## #47 — Add athlete-controlled read-only Viewer role

**Status** Implemented and verified locally.

**Components** Viewer assignments, scoped readers and mutation guards.

**Passing checks** default deny, mixed grant combinations, revoked/stale/concurrent grants, forged IDs and direct form POST checks.

**Pending and blockers** No outstanding local acceptance criteria.

- [x] Athlete can assign/revoke viewer and individual data grants; viewer sees only assigned athlete and granted categories.
- [x] Viewer cannot create/edit/delete body/races/training/permissions, trigger sync, read credentials, raw FIT/GPS or access other athlete records via forged IDs or direct requests.
- [x] Viewer can change own password/sign out only; all UI mutation affordances absent for athlete data.
- [x] Test role matrix, default deny, grant, partial grants, stale/concurrent changes, revocation, cross-athlete isolation and direct mutation attempts; migration preserves existing users/assignments.

Next action is pull-request review.

## #48 — Make Athlete OS an installable secure PWA

**Status** Implemented and verified locally.

**Components** manifest, icons, app shell and offline worker.

**Passing checks** persistent Chromium installability, icon dimensions, update prompt, offline recovery, cache inspection and account switching.

**Pending and blockers** Physical iOS/iPadOS and Android installation remains untested. Chromium installability and cache behavior verified.

- [x] Valid manifest, icons, app scope/start URL, standalone and safe-area layout; install guidance on iOS/Android.
- [x] Service worker registers on secure context, static asset/offline fallback works, updates safely.
- [x] Browser tests confirm no private data in Cache Storage and no cross-user reuse, logout and online/offline recovery work.
- [x] Document actual device/browser checks vs untested environments; do not claim iOS install verified unless actually tested.

Next action is pull-request review.

## #49 — Standardize specialist charts, filters and usability regression checks

**Status** Implemented and verified locally.

**Components** date presets, approved captures and end-to-end regression harness.

**Passing checks** 26 tests, build/lint/typecheck, audit, 256 responsive checks, 32 axe scans, 24 screenshots, FIT and retry.

**Pending and blockers** Hosted PR checks are tracked in GitHub. Live Garmin verification and physical mobile devices remain outside this run.

- [x] Responsive checks at 320/360/390/430/768/1024/1440/1920 CSS px, RTL, no unintended overflow, accessible keyboard and touch interactions.
- [x] Existing date, chart sampling, large FIT, error retry, authorization and data integrity regressions pass; unit/build/lint/typecheck/CI audit pass or document existing warnings.
- [x] Capture actual mobile/desktop screenshots for dashboard, activities + sport details, combined health + sleep, progress + body, More, races, settings, login and viewer.
- [x] Report actual usability results, blockers and gaps; no fabricated measurements or live Garmin verification.

Next action is pull-request review.


## Validation and resume checkpoint

- Implementation commits: `1e02589` and `507a50f`. The branch history includes the final performance, validation and screenshot commit.
- The production build, typecheck, lint (two existing warnings), 26 unit/database/supervisor tests, clean and populated migration, HTTP authorization, race/body, Garmin, FIT and redacted error-retry checks passed locally.
- The approved mobile PNGs and desktop HTML were compared against the 12 production screens. The 24 captures and Chromium/PWA evidence are linked in [VALIDATION.md](VALIDATION.md).
- The first HTTP run surfaced a missing coach scope flag on Today. Restoring the existing race/body access resolved it and the suite passed. The first Chromium installability smoke used an incognito context, which disables installation, while the subsequent disposable persistent profile passed.
- Operator procedures for migration, Viewer provisioning, PWA installation and rollback are in [DELIVERY.md](DELIVERY.md). Use the branch and pull request for review. No live database, live Garmin credentials or live user data were used.
