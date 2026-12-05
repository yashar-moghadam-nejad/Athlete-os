# Athlete OS V3 progress

- Staging baseline: `72dbd13c23db8522459005f6a03024ba1c3fec53` (merged PR #39).
- Approved visual references: `e2e4cf3285f52f870d37812f17fc1dfebf234154`. Inspected the original gallery and interactive HTML.
- PR #39 reported a successful production build, lint (two existing warnings), typecheck, 25 tests, 160 viewport checks and a 20,000-sample FIT regression. Local baseline: exact install, Prisma generation, lint (two existing warnings), typecheck, clean staging-schema deploy and 25 unit/database/supervisor tests passed.

## #40 — Simplify navigation and unify the mobile-first workspace

Status: implemented, validation in progress. Changed components: AppShell, route layouts, deep links. Tests and evidence: see validation checkpoint below. Blockers: none recorded.

- [ ] Five destinations on mobile, same information hierarchy on desktop; no duplicate navigation.
- [ ] Old health/recovery/performance/activity links still reach equivalent authorized content.
- [ ] No horizontal page overflow at 320/390/430/768/1440px; touch targets, keyboard focus and accessible labels.
- [ ] User can reach detail pages and return without losing prior context.

Next: verify the unchecked criteria in the isolated release candidate.

## #41 — Redesign Today dashboard as a chart-free daily briefing

Status: implemented, validation in progress. Changed components: Today cards, weekly totals and persisted sync status. Tests and evidence: see validation checkpoint below. Blockers: none recorded.

- [ ] No chart components or mini-chart rendering anywhere on Today.
- [ ] VO2 Max has a visually independent sports progress heading; latest activity displays only that activity.
- [ ] One tap to latest activity and relevant metric detail; body and race summaries link correctly.
- [ ] Weekly totals honor Tehran Saturday week, avoid child double-counting, missing values remain unknown; sync state reflects actual persisted status.
- [ ] Verify athlete, coach, viewer and absent/partial data layouts without exposing unshared values.

Next: verify the unchecked criteria in the isolated release candidate.

## #42 — Streamline activity history and sport-specific detail pages

Status: implemented, validation in progress. Changed components: activity filters, return context, sport summaries, FIT views. Tests and evidence: see validation checkpoint below. Blockers: none recorded.

- [ ] Filters and dates work and persist on return; list-to-detail and back are clear.
- [ ] Sport-specific summaries and tabs, correct units, null-safe metrics; no empty metric-card grids.
- [ ] Existing sport types, recorded detail, charts, laps and zones remain accessible; 20k FIT regression remains passing.
- [ ] Viewer/coach only see granted data, no raw export/GPS unless already explicitly authorized (viewer never gets these).

Next: verify the unchecked criteria in the isolated release candidate.

## #43 — Merge Health and Recovery into one metric hub

Status: implemented, validation in progress. Changed components: health hub, metric readers and legacy wellness routes. Tests and evidence: see validation checkpoint below. Blockers: none recorded.

- [ ] One navigation destination, no duplicated health/recovery landing pages.
- [ ] Each metric opens its own details; chart axes/units, touch inspection and range state work.
- [ ] Separate sharing grants enforced in UI and server even for combined page and direct URLs.
- [ ] Missing/stale observations and absent personal baseline displayed accurately; calorie components not double counted.

Next: verify the unchecked criteria in the isolated release candidate.

## #44 — Simplify More, competitions and account settings

Status: implemented, validation in progress. Changed components: Progress hub, body summary, body trend ranges. Tests and evidence: see validation checkpoint below. Blockers: none recorded.

- [ ] Direct, intuitive links from More, no duplicate primary race; preserve all existing race management/result functions.
- [ ] Viewer has read-only races and own account controls only; no athlete account/connection/permission-management controls.
- [ ] Existing coach sharing and profile workflows preserved; meaningful sync status without showing secrets.
- [ ] Install entry is supported by actual PWA behavior when delivered; no fake install success.

Next: verify the unchecked criteria in the isolated release candidate.

## #45 — Consolidate sports progress and body composition

Status: implemented, validation in progress. Changed components: More, competitions, Settings. Tests and evidence: see validation checkpoint below. Blockers: none recorded.

- [ ] Progress hub and body details follow compact approved V3 hierarchy, charts only on metric detail pages.
- [ ] Existing body CRUD, history and comparison functionality preserved; direct entry available to athlete only.
- [ ] Different-device comparisons respect existing rules and nulls; VO2 values are dated and sport-specific.
- [ ] Coach/viewer access checked server-side; viewer cannot mutate or access unshared data.

Next: verify the unchecked criteria in the isolated release candidate.

## #46 — Support login using username or email

Status: implemented, validation in progress. Changed components: identifier lookup, login, schema and provisioning. Tests and evidence: see validation checkpoint below. Blockers: none recorded.

- [ ] Existing athlete/coach accounts authenticate by email and their assigned username with mixed case.
- [ ] Viewer can authenticate after provisioning; duplicate/ambiguous identifiers rejected at persistence and application layers.
- [ ] Wrong password/unknown identifier give equivalent safe errors; existing rate limits and authorization remain effective.
- [ ] Migration tested on fresh and populated DB; document provisioning and rollback; no password reset or user creation on live DB.

Next: verify the unchecked criteria in the isolated release candidate.

## #47 — Add athlete-controlled read-only Viewer role

Status: implemented, validation in progress. Changed components: Viewer assignment service, scoped readers, race/body actions, Settings. Tests and evidence: see validation checkpoint below. Blockers: none recorded.

- [ ] Athlete can assign/revoke viewer and individual data grants; viewer sees only assigned athlete and granted categories.
- [ ] Viewer cannot create/edit/delete body/races/training/permissions, trigger sync, read credentials, raw FIT/GPS or access other athlete records via forged IDs or direct requests.
- [ ] Viewer can change own password/sign out only; all UI mutation affordances absent for athlete data.
- [ ] Test role matrix, default deny, grant, partial grants, stale/concurrent changes, revocation, cross-athlete isolation and direct mutation attempts; migration preserves existing users/assignments.

Next: verify the unchecked criteria in the isolated release candidate.

## #48 — Make Athlete OS an installable secure PWA

Status: implemented, validation in progress. Changed components: manifest, icons, offline worker and install UI. Tests and evidence: see validation checkpoint below. Blockers: none recorded.

- [ ] Valid manifest, icons, app scope/start URL, standalone and safe-area layout; install guidance on iOS/Android.
- [ ] Service worker registers on secure context, static asset/offline fallback works, updates safely.
- [ ] Browser tests confirm no private data in Cache Storage and no cross-user reuse, logout and online/offline recovery work.
- [ ] Document actual device/browser checks vs untested environments; do not claim iOS install verified unless actually tested.

Next: verify the unchecked criteria in the isolated release candidate.

## #49 — Standardize specialist charts, filters and usability regression checks

Status: implemented, validation in progress. Changed components: range selector, chart usability and browser harness. Tests and evidence: see validation checkpoint below. Blockers: none recorded.

- [ ] Responsive checks at 320/360/390/430/768/1024/1440/1920 CSS px, RTL, no unintended overflow, accessible keyboard and touch interactions.
- [ ] Existing date, chart sampling, large FIT, error retry, authorization and data integrity regressions pass; unit/build/lint/typecheck/CI audit pass or document existing warnings.
- [ ] Capture actual mobile/desktop screenshots for dashboard, activities + sport details, combined health + sleep, progress + body, More, races, settings, login and viewer.
- [ ] Report actual usability results, blockers and gaps; no fabricated measurements or live Garmin verification.

Next: verify the unchecked criteria in the isolated release candidate.


## Validation checkpoint

- First V3 production build passed. Populated-schema migration test passed, including collision rollback, preserved hashes and coach relationships, and denied Viewer defaults.
- Username/Viewer HTTP and existing authentication HTTP passed on an isolated local production build.
- The race/body HTTP suite exposed a missing coach scope flag on Today. The coach now receives the existing body/competition permissions in the shared access result. Rebuild and rerun are pending.
- Production dependency audit reported zero advisories. The full lockfile reported one existing low-severity development advisory.
