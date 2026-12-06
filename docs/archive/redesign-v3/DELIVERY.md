# Athlete OS V3 delivery

V3 is based on staging commit `72dbd13c23db8522459005f6a03024ba1c3fec53` (PR #39). The visual baseline is the user-approved gallery and HTML at `e2e4cf3285f52f870d37812f17fc1dfebf234154`. The workspace uses the approved five-destination Persian RTL shell and dark palette. All displayed measurements come from authorized local records.

[Approved gallery and interactive prototype](https://github.com/yashar-moghadam-nejad/Athlete-os/tree/e2e4cf3285f52f870d37812f17fc1dfebf234154/docs/redesign-v3/approved)

## Release scope

| Issue | Implementation |
|---|---|
| #40 | Today, Activities, Health and Recovery, Progress and More are the five primary destinations. Legacy analytics links continue to reach authorized detail views. |
| #41 | Today shows persisted sync state, daily recovery, Tehran-week training totals, the latest activity, a distinct VO₂ Max section, body and competition summaries. |
| #42 | Search, all sport groups and recorded type filters, dated paging and list-to-detail context. Existing sport-specific sections, laps, zones, multisport and FIT data remain available within their grants. |
| #43 | One Health and Recovery hub with independently scoped sleep, HRV, heart, energy, stress, movement and respiration details. |
| #44 | More provides competitions, account settings, install guidance and sign-out. Owner connection management remains in Settings, and a featured competition appears once. |
| #45 | Progress provides separate dated running and cycling VO₂ Max, lactate threshold and training load. Body summary, direct owner entry, history, trends, comparisons and segments retain the device-aware rules. |
| #46 | A single username/email field supports mixed case and uses the existing Auth.js session, throttling and password rotation policies. |
| #47 | A separate Viewer identity has default-disabled Activities and performance, Health, Recovery, Body and Competition grants. Athlete-controlled management uses version checks and server-derived scope. |
| #48 | Standalone manifest, install guidance, app icons and a service worker with a public offline message and controlled updates. |
| #49 | Shared specialist ranges and chart inspection, original sample pagination, responsive and accessibility checks, and mobile/desktop captures. |

See the [acceptance checklist](PROGRESS.md) and [validation record](VALIDATION.md) for the status and test boundaries.

## Security and Garmin impact

- Viewer assignments are scoped to one athlete and bound to the Viewer ID from the authenticated session. Server-side reads check current grants. Body, race, sharing, sync and profile mutations reject Viewer sessions. Owner-only FIT downloads, GPS tracks and raw records remain owner-only.
- Viewer reassignment within an athlete's account and grant changes use the existing athlete transaction lock and optimistic versions. Revocation clears all grants, and restoring an assignment starts with each category disabled. Each user has a separate password and session.
- The worker, Garmin API authentication, ingestion, scheduler, quotas, retry logic, historical cursors, FIT persistence and Garmin source records are unchanged. V3 reads the local database. No live Garmin credentials or live data were accessed.
- Cache Storage holds only the versioned public offline document. Protected documents go to the network. The worker does not intercept API or FIT requests, store private assets or queue writes.

## Migration instructions

Run these steps only in a separately authorized rollout, first against an isolated copy of the target schema.

1. Take a verified PostgreSQL backup using the normal operator procedure. On the restored copy, check for collisions with `SELECT count(*) FROM (SELECT lower(email) FROM users GROUP BY lower(email) HAVING count(*) > 1) collisions;`. If any exist, resolve the identity ambiguity with the account owners before rerunning. The migration fails atomically on collision.
2. With the target database URL already configured securely, run `npm run db:migrate` from the checked-out release or the existing operator directory. Use the same configuration to run `npm run check:db`. Verify application readiness at `GET /api/readiness` after the separately authorized web rollout.
3. Migration `202612050002_usernames_and_viewers` backfills `user-<existing-user-uuid>`, adds case-insensitive email uniqueness and a username constraint, and creates the Viewer role and assignment table. Existing user IDs, password hashes, role, session versions and relationships are preserved. Fresh identities without explicit usernames receive a generated unique username. Users can read their username in Settings.

## Viewer provisioning

Use a migrated database and a trusted operator environment with this release checked out and `npm run db:generate` already run. Supply a JSON object with `email`, `username`, `displayName` and `password` through stdin to `node scripts/provision-viewer.mjs`, using the organization's secret manager or an equivalent protected source. The username is 3–48 ASCII characters, starting with a letter or digit. Letters, digits, dot, underscore and hyphen are accepted. Use a unique random temporary password of at least 16 characters, delivered privately to the Viewer. A duplicate identity fails without overwriting an account.

The Viewer changes the temporary password on first sign-in. From **بیشتر → حساب کاربری و تنظیمات → مدیریت دسترسی مشاهده‌گر**, the athlete adds that username and saves only the desired grants. **لغو دسترسی** removes all grants on subsequent requests. A previously revoked assignment can be restored by the same athlete with all grants disabled, then configured again. Operator provisioning creates the login identity only. The athlete controls all data access.

## Install on a device

Open Athlete OS over HTTPS and go to **بیشتر → نصب برنامه**. In iOS/iPadOS Safari use **Share → Add to Home Screen**. In supported Android Chrome or desktop Chromium use the native **Install** action when it is offered. If the in-app button is unavailable, check the browser menu. Open the installed icon to use standalone mode. Online sign-in is required under the existing session policy. When a new worker finishes installing, save any current form and choose **بازخوانی و به‌روزرسانی** to reload.

## Rollback

Return the web application to the approved staging build through the normal release process. The V3 migration is additive. Leave its columns, index, enum value and Viewer records in place. Before starting pre-V3 application code, the authorized operator should disable Viewer identities and increment their session versions, because pre-V3 does not interpret Viewer permissions. Preserve a list of the Viewer identities that were active before rollback for a subsequent approved restoration.

```sql
UPDATE users
SET is_active = false, session_version = session_version + 1
WHERE role = 'VIEWER' AND is_active = true;
```

The V3 service worker always requests account pages from the network and can safely coexist with the prior online web app. To retire it, serve a replacement `/sw.js` at the same scope that activates, removes only `athlete-os-offline-*` caches and unregisters itself. Retain the database backup per the existing recovery procedure.

## Release boundaries

Physical iOS and Android installation, live Garmin synchronization and hosted rollout are outside the local verification environment. All screenshots and performance timings use isolated synthetic fixtures. No live migration, live account provisioning, deployment, merge or issue closure was performed.
