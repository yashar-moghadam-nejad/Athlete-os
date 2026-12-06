# MVP acceptance and release
This single PR consolidates Issues #4–#20 at the product owner's request, replacing the usual one-issue-per-branch workflow for this release only. No new package dependencies or database migrations. Existing users, training and races are preserved. All business mutations use server actions; no parallel public API. Profile updates are optimistic; shared operations are serialized by the athlete profile row and verify account/membership after locking. Forms support Persian/Gregorian conversion with exact Intl round-trip, accepted Gregorian years 1900–2200 and full-week navigation inside that range. Distances stored in meters; race finish times in seconds. Rest has optional notes, no training metrics.
 
## Acceptance checks
- CI: committed lock, Prisma generation and migrations, lint, typecheck, calendar tests, database constraints, Docker build, existing auth HTTP tests, MVP HTTP integration tests (both roles, stale writes, past week, copy race, primary race concurrency, actual result, dashboard, account name, revoke/regrant and forged mutations), staging operator checks.
- The initial authenticated layout intentionally has no preauthorization loading boundary; do not reintroduce a streamed protected page before authorization.
- Manual staging UAT: mobile/desktop browser keyboard and modal flow, Tehran date entry, create multiple training sessions, edit/move/delete, copy individual and whole week to empty and nonempty destinations, past-week restrictions, race create/edit/delete/registration/result, primary goal fallback and countdown, dashboard refresh in both accounts, revoke/regrant coach and password recovery. Verify /api/readiness before and after deployment. Do not rerun provisioning against existing users.
- No bundled Vazirmatn binary yet; existing Tahoma fallback retained. Actual viewport/keyboard testing, verified backups/restore, and real two-account acceptance are release gates. No production release to main as part of this PR.
- Rollback: redeploy prior staging image; database schema unchanged in this PR. New data remains in PostgreSQL.

> Historical release acceptance. Training checks below are superseded by [2026-12-02 scope override](SCOPE-20261202.md); current CI verifies their removal and retains race/body/auth checks.


## Workout Builder acceptance
- Coach can define and update one plan per running, cycling, swimming or strength session from the activity detail dialog; athlete can only read it.
- Running and cycling steps accept duration, speed, repeat count, rest and optional intensity; running Pace is derived from km/h and is never separately editable.
- Swimming steps accept repeat count, distance per repeat, rest and stroke.
- Strength groups derive single/superset/triset/giant-set labels from exercise count; each exercise has reps/time, group has sets and rest, and no load/weight field is exposed.
- One save persists the complete plan. Optimistic version checks reject stale writes; old weeks cannot be edited.
- Copying one session or a whole week creates an independent copy of each associated plan. Deleting the session cascades its plan.
- Changing the sport of a session with a plan is blocked until the plan is removed.
- Verify mobile layout, keyboard operation, empty/invalid rows, and the coach-to-athlete visibility flow on staging.
