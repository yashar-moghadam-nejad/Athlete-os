# Garmin staging operations

## Deploy the dedicated scheduler

Use the `worker` image target on a private Darkube workload with a worker-only database identity and the existing provider settings. The web service and operator jobs use separate images and secret bindings. The [deployment and rollback sequence](../operations/DEPLOYMENT.md) covers scheduler handoff, role grants and preserving database state.

The scheduler checks immediately on startup and every five minutes. Each check starts a fresh worker and skips its tick if the previous worker is still running. The same PostgreSQL advisory lock applies to every replica and manual invocation. Dataset intervals, retry deadlines, persisted cursors and fences remain in the database. The supervisor asks a worker to stop after six minutes and kills an unresponsive worker after a further 20 seconds. Allow at least 25 seconds for workload termination.

To pause automatic execution, stop or scale the worker to zero and allow it to exit. If interrupted, let its existing leases expire normally. Check worker logs for `scheduler_configured`, `scheduler_worker_launched` and `worker_finished`. Observe the next tick and verify single ownership. The worker has no public listener.

## Secrets and settings

| Runtime variable | Meaning |
|---|---|
| `DATABASE_URL` | Private worker-role URL, using a direct connection or session-mode pooling. |
| `GARMIN_SCHEDULER_ENABLED` | Dedicated worker activation flag. The default is `false`. Set exactly `true` for immediate and recurring Worker execution. |
| `GARMIN_PERSONAL_API_KEY` | Server-side runtime secret from Garmin Connect web settings under Profile & Account → Settings → Personal API Key. Never put it in a build argument, browser variable, command argument, GitHub issue or logs. |
| `GARMIN_PROFILE_ID` | Stable decimal owner ID confirmed on the athlete's own official response, `ownerId` from activity search or `userProfileId` from daily summary. Obtain it in a trusted terminal using Garmin's documented API or official reference client. Avoid terminal logging and treat the identifier as private. |
| `GARMIN_TERMS_CONFIRMED` | Set to `true` after the owner has reviewed the terms shown during key issuance and confirmed the selected archive, FIT retention and owner export are permitted. |
| `GARMIN_HISTORY_START` | Owner-confirmed first possible calendar date of health records, Gregorian YYYY-MM-DD. Omit for recent sync only. Activity history discovers all visible pages without an assumed first date. |
| `GARMIN_SYNC_INTERVAL_MINUTES` | Starts a new incremental pass after 60 min by default. Supported app setting 15–10080. |
| `GARMIN_OVERLAP_DAYS` | Seven trailing days by default plus current date and a one-day forward allowance for travel. Supported app setting 1–90. |
| `GARMIN_SYNC_CONFIGURED` | Optional web-only `true` indicator in Settings. It neither activates the scheduler nor verifies connectivity. The Settings connection date reflects a successful API ownership probe. |

Activity search uses a fixed local end date while paging ascending, then a recurring full sweep every 30 days. Garmin exposes an offset over a mutable result set. Edits/new arrivals can move records during a pass. Overlap and subsequent reconciliation re-read records, but a single changing snapshot cannot guarantee a complete point-in-time enumeration. No record is removed because it is absent from a search page. Health and activity checkpoints advance after successful writes and survive restart. Incremental passes start before the overlap boundary when needed to catch up after a longer outage. Missing record responses do not erase prior data.

### Recover parked daily jobs on the Germany worker

This fix uses the existing Garmin tables and worker settings. Run these commands in the trusted terminal of the updated worker image after rollout:

```sh
cd /app/operator
node scripts/garmin-sync.mjs --retry-parse-failures --dry-run
node scripts/garmin-sync.mjs --retry-parse-failures
node scripts/garmin-sync.mjs
```

The dry run lists eligible dataset, cursor date, job kind and error code. For the reported incident, look for heart and sleep incremental jobs at **2026-11-28**, and heart, sleep and HRV history jobs at **2026-01-01**, if they are still parked. The apply command requeues those jobs at their saved cursors and also includes any parked single-day parsing repairs. Repeating it on an already queued or recovered job is a no-op. Both commands use the worker's advisory lock. If the lock is held, wait for the active worker to finish and retry. The apply command preserves existing records, original FIT files and raw response archives. The normal worker invocation uses the existing secret settings, validates account ownership and honors any stored rate-limit deadline. The scheduler continues draining the queue after the bounded manual invocation.

A genuine `invalid_json` or `invalid_shape` response is archived before the main daily cursor moves on. The same transaction saves a parked `repair:YYYY-MM-DD` job. Its `cursor.failedHash` identifies the archived revision by athlete, dataset, requested date (`garmin_archives.sourceKey`) and hash. These repairs can be retried with the same operator command or the **Retry** action in Settings. A retry fetches that date again. If it still cannot be parsed, the single-day job parks again. Authentication failures, rate limits and database failures retain the affected cursor. Provider responses are bounded at transport, JSON/record processing and FIT expansion/decode. Input limit failures park the current job with a stable size category. Oversized responses stop before storing partial bytes. Accepted original bytes remain unchanged. A downloaded archive that exceeds the FIT expansion or decode limits remains archived, with its cursor available for reviewed retry. Review repeated size failures before using the Settings Retry control. No owner payload-size distribution was used to set these initial limits.

Worker logs emit JSON events for startup, configuration validation, advisory lock, account validation, each attempted dataset and date or page, and exit. `no_data` is a successful empty observation. `deferred` means the range continued and a dated parsing repair was retained. Check the exit event for record counts, elapsed time, stop reason and due job count. The count is job rows due at exit, so it excludes future retries and does not estimate remaining historical days. A run with failed or deferred jobs exits nonzero. The logs exclude raw responses, measurement values, activity IDs, account IDs, keys and tokens.

### Disconnect, rotation and retention

- Use the athlete's Settings to stop synchronization. The worker checks the switch before network work and checks the fence before storage. Revoke the key in Garmin Connect web settings and remove it from the worker environment for a provider-side disconnect. Existing history remains subject to current grants; raw data stays owner-only.
- For rotation, disable ingestion, revoke the old key, issue a replacement for the same Garmin owner, inject it as a new runtime secret and restart. Keep the profile ID unchanged. Re-enable ingestion and review validation in Settings. Remove old runtime revisions containing the old secret according to platform policies.
- The owner can download original FIT revisions from the activity's information tab where terms permit. For complete raw archival export, ask the trusted operator to export only rows scoped to the owner's `athleteId` from `garmin_archives`, plus `garmin_file_links` joined to `garmin_files` on hash. Use a private encrypted export location, verify file SHA-256, and retain/delete copies according to the agreed terms. FIT and raw payloads can contain precise location and health information. Coach and Viewer can see explicitly granted analytics. Archives, GPS and original FIT remain owner-only.
- For explicit owner-authorized deletion, stop scheduler, remove its key and disable ingestion first. In a reviewed DB transaction delete only the verified owner's row in `garmin_connections` by athlete ID, then remove unreferenced Garmin binary blobs using `NOT EXISTS` against `garmin_file_links`. Account-scoped Garmin rows cascade, while shared binary content stays until its final link is gone. Check backups/exports separately for retention obligations. Never delete the athlete profile, body, race or auth tables.
- Retry parked jobs from Settings and use **Continue history** to resume or restart the historical sweep. Corrupt FIT originals remain archived. To retry decoding available FIT bytes after a parser update, run `node /app/operator/scripts/garmin-sync.mjs --reprocess-fit <activity-id>` in a trusted worker maintenance job. Raw JSON bytes are staged before normalization and can be reprocessed using the adapters in a controlled maintenance task. The current CLI supports offline FIT replay; JSON normalization retry from Settings fetches again.

## Live acceptance checklist

- [ ] Owner accepts the actual personal API terms and confirms archive/export permissions. Use a dedicated staging key. Confirm any revocation is immediate on a trusted staging account. Verify ungranted routes are denied and raw, GPS, export and sync actions remain owner-only.
- [ ] Verify plain JWT exchange, profile binding, key rejection/expiry, 401 retry, 429/Retry-After, network egress and scheduler non-overlap. Check sanitized status and no credential or source payload in logs.
- [ ] Compare freshness, coverage and captured first/last dates against Garmin Connect. Pause the scheduler mid-backfill, resume and compare record and content counts on a repeated window. Edit a recent and old activity, and validate both refresh paths. Inspect rates and storage before adjusting schedule.
- [ ] Compare calories, steps, HR samples, respiration, stress durations, sleep/naps/stages as available, HRV categories and baselines, running versus cycling VO₂, and activity-level lactate threshold HR. Validate the sleep score map key, generic VO₂ classification and sensor support. Check zero versus absent, overnight and travel dates and Saturday-first week.
- [ ] Check running, cycling, pool/open-water swimming, strength, multisport parent/children/transitions, indoor and unusual/custom sports. Compare file hashes, decoded GPS, specialized fields and older edits. Check no duplicate totals across activity parents and children.
- [ ] Check charts/filtering/navigation at phone and desktop sizes and with keyboard and touch. Test race, body, password and settings with both roles.
- [ ] Back up and restore in a private environment, revoke staging key when done, and verify scheduler behavior after a web/worker restart.

## Known deviations and open evidence

Public Swagger documents stage durations and naps but gives no hypnogram intervals, stress or respiration sample source, or explicit restlessness field. The UI shows documented observations and archives extra selected response fields. Sleep score `overall` is a provisional exact map-key selection and requires account verification. Public documentation gives no standalone lactate threshold history or universally historical zone boundaries. The view uses explicit activity-reported LTHR, and uses recorded zone durations when present. Device availability remains unverified.

Unknown sports and unsupported details render using original fields. Several advanced metrics and sport-specific visualizations remain generic, including exercise grouping by muscle, historical zone boundary interpretation, sleep-stage intervals and exact dynamic handling of some FIT developer fields. Date inputs use browser Gregorian pickers and dates render in Persian. Multi-source mixed completeness cannot be proven from undocumented arrays; unversioned shrinking samples are kept in the raw archive and do not replace the longer accepted series. The current structured layer uses shared record and sample tables rather than a separate table per metric/dataset, and retains FIT message arrays alongside their indexed samples. Health sweeps depend on an operator-supplied earliest date. Deployment verification includes the Darkube restart and log checks above.

## Historical validation from the initial Garmin delivery

| Check | Result |
|---|---|
| `npm ci`, `npm run db:generate` | Passed on Node 24.22.3. Existing ESLint peer dependency warnings during install. |
| `npm run db:migrate` | Passed on fresh PostgreSQL 16, on repeat, and on a phase-1 upgrade. The upgrade preserved byte-for-byte JSON snapshots of synthetic user, athlete profile, coach assignment, race and body-analysis rows. |
| `npm run lint`, `npm run typecheck`, `npm run build` | Passed. Lint reports the two pre-existing warnings in PostCSS and the body paper form. |
| `npm run test:garmin` | Six fixture tests passed, including DB revision deduplication, corrections, leases, retries, raw recovery staging and FIT content deduplication. |
| `npm run test:auth-db`, `node --test tests/calendar.test.mjs` | One auth DB test and three calendar tests passed. |
| `node tests/auth-http.test.mjs`, `node tests/mvp-http.test.mjs`, `node tests/garmin-http.test.mjs` | Passed against the standalone app and isolated fixtures. Local readiness returned 200. |
| Chromium layout | Eight routes passed RTL and overflow assertions at 320, 360, 768 and 1440 CSS pixels. To reproduce, set `GARMIN_PLAYWRIGHT_MODULE` to your installed playwright-core module path, set `GARMIN_CHROMIUM_PATH` to Chromium, and run `node tests/garmin-http.test.mjs` against the local standalone app and `athlete_os_test`. |
| Live Garmin and Darkube | Pending trusted staging credentials, account terms confirmation and deployment authorization. |

The PR's dependency audit flagged the inherited `cross-spawn` 7.0.6 transitive pin. The lockfile now resolves 7.1.2. The normal local Docker build failed on the Cloud npm proxy certificate, and a CA-mounted retry reached the registry but ran out of local disk during installation. Hosted CI validates the staging image separately.
