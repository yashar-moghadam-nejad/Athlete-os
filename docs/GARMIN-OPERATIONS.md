# Garmin staging operations

## Migration and worker deployment

1. Confirm the staging database is separate from production. Back up staging and verify the backup can be restored. Check that `202612020001_remove_training` is applied and both retired tables are absent. The Garmin migration is additive. If staging still has the planner tables, complete the separate planner retirement procedure first.
2. Build the staging Docker target and deploy the reviewed image to staging. In the authenticated operator terminal run `cd /app/operator && npm run db:migrate` once. The candidate readiness endpoint expects the Garmin table, even when Garmin is disabled. Check `/api/health` and `/api/readiness` and confirm `/training` returns 404.
3. Use a single private scheduler workload with the same staging image and database network. Invoke `npm --prefix /app/operator run garmin:sync` every five minutes. The worker bounds each invocation and PostgreSQL controls the interval for each dataset. For Kubernetes use a CronJob with `concurrencyPolicy: Forbid`, `restartPolicy: Never`, `backoffLimit: 0`, and `activeDeadlineSeconds: 360`. Use a direct PostgreSQL connection or session-mode pooling because the worker uses a session advisory lock. No public webhook is needed. Native scheduled-command support for the specific Darkube account still needs operator verification. A trusted cron runner on the private database network can run the same command if native scheduling is unavailable.
4. Configure the worker using the settings below and run it once from the trusted operator terminal. Confirm sanitized status in Settings and review per-dataset coverage before enabling the recurring schedule. Observe PostgreSQL and backup size during backfill, especially on accounts with long FIT history.

Rollback: disable the scheduler and Garmin ingestion. The additive migration can remain in place while rolling back the web image. Preserve raw archives, cursor state and FIT bytes unless the owner explicitly requests deletion under the terms. A database restore rolls back all app writes after the backup timestamp, so coordinate restoration with the owner.

## Secrets and settings

| Runtime variable | Meaning |
|---|---|
| `DATABASE_URL` | Staging database, provided to the web and worker. |
| `GARMIN_PERSONAL_API_KEY` | Worker-only secret from Garmin Connect web settings under Profile & Account → Settings → Personal API Key. Never put it in a build argument, browser variable, command argument, GitHub issue or logs. |
| `GARMIN_PROFILE_ID` | Stable decimal owner ID confirmed on the athlete's own official response, `ownerId` from activity search or `userProfileId` from daily summary. Obtain it in a trusted terminal using Garmin's documented API or official reference client. Avoid terminal logging and treat the identifier as private. |
| `GARMIN_TERMS_CONFIRMED` | Set to `true` after the owner has reviewed the terms shown during key issuance and confirmed the selected archive, FIT retention and owner export are permitted. |
| `GARMIN_HISTORY_START` | Owner-confirmed first possible calendar date of health records, Gregorian YYYY-MM-DD. Omit for recent sync only. Activity history discovers all visible pages without an assumed first date. |
| `GARMIN_SYNC_INTERVAL_MINUTES` | Starts a new incremental pass after 60 min by default. Supported app setting 15–10080. |
| `GARMIN_OVERLAP_DAYS` | Seven trailing days by default plus current date and a one-day forward allowance for travel. Supported app setting 1–90. |
| `GARMIN_SYNC_CONFIGURED` | Optional web-only `true` indicator that a worker is configured. The Settings connection date reflects an actual successful API ownership probe independently. |

Activity search uses a fixed local end date while paging ascending, then a recurring full sweep every 30 days. Garmin exposes an offset over a mutable result set. Edits/new arrivals can move records during a pass. Overlap and subsequent reconciliation re-read records, but a single changing snapshot cannot guarantee a complete point-in-time enumeration. No record is removed because it is absent from a search page. Health and activity checkpoints advance after successful writes and survive restart. Incremental passes start before the overlap boundary when needed to catch up after a longer outage. Missing record responses do not erase prior data.

### Recover parked daily jobs on the Germany worker

This fix uses the existing Garmin tables and worker settings. Run these commands in the trusted terminal of the updated worker image after rollout:

```sh
cd /app/operator
npm run garmin:sync -- --retry-parse-failures --dry-run
npm run garmin:sync -- --retry-parse-failures
npm run garmin:sync
```

The dry run lists eligible dataset, cursor date, job kind and error code. For the reported incident, look for heart and sleep incremental jobs at **2026-11-28**, and heart, sleep and HRV history jobs at **2026-01-01**, if they are still parked. The apply command requeues those jobs at their saved cursors and also includes any parked single-day parsing repairs. Repeating it on an already queued or recovered job is a no-op. Both commands use the worker's advisory lock. If the lock is held, wait for the active worker to finish and retry. The apply command preserves existing records, original FIT files and raw response archives. The normal worker invocation uses the existing secret settings, validates account ownership and honors any stored rate-limit deadline. The scheduler continues draining the queue after the bounded manual invocation.

A genuine `invalid_json` or `invalid_shape` response is archived before the main daily cursor moves on. The same transaction saves a parked `repair:YYYY-MM-DD` job. Its `cursor.failedHash` identifies the archived revision by athlete, dataset, requested date (`garmin_archives.sourceKey`) and hash. These repairs can be retried with the same operator command or the **Retry** action in Settings. A retry fetches that date again. If it still cannot be parsed, the single-day job parks again. Authentication failures, rate limits and database failures retain the affected cursor.

Worker logs emit JSON events for startup, configuration validation, advisory lock, account validation, each attempted dataset and date or page, and exit. `no_data` is a successful empty observation. `deferred` means the range continued and a dated parsing repair was retained. Check the exit event for record counts, elapsed time, stop reason and due job count. The count is job rows due at exit, so it excludes future retries and does not estimate remaining historical days. A run with failed or deferred jobs exits nonzero. The logs exclude raw responses, measurement values, activity IDs, account IDs, keys and tokens.

### Disconnect, rotation and retention

- Use the athlete's Settings to stop synchronization. The worker checks the switch before network work and checks the fence before storage. Revoke the key in Garmin Connect web settings and remove it from the worker environment for a provider-side disconnect. Existing history remains athlete-only.
- For rotation, stop the worker, revoke the old key, issue a replacement for the same Garmin owner, inject it as a new worker secret and restart. Keep the profile ID unchanged. Review validation in Settings before resuming the schedule. Remove old runtime revisions containing the old secret according to platform policies.
- The owner can download original FIT revisions from the activity's information tab where terms permit. For complete raw archival export, ask the trusted operator to export only rows scoped to the owner's `athleteId` from `garmin_archives`, plus `garmin_file_links` joined to `garmin_files` on hash. Use a private encrypted export location, verify file SHA-256, and retain/delete copies according to the agreed terms. FIT and raw payloads can contain precise location and health information. No coach sharing is enabled.
- For explicit owner-authorized deletion, stop scheduler, remove its key and disable ingestion first. In a reviewed DB transaction delete only the verified owner's row in `garmin_connections` by athlete ID, then remove unreferenced Garmin binary blobs using `NOT EXISTS` against `garmin_file_links`. Account-scoped Garmin rows cascade, while shared binary content stays until its final link is gone. Check backups/exports separately for retention obligations. Never delete the athlete profile, body, race or auth tables.
- Retry parked jobs from Settings and use **Continue history** to resume or restart the historical sweep. Corrupt FIT originals remain archived. To retry decoding available FIT bytes after a parser update, run `npm --prefix /app/operator run garmin:sync -- --reprocess-fit <activity-id>` in the trusted operator terminal. Raw JSON bytes are staged before normalization and can be reprocessed using the adapters in a controlled maintenance task. The current CLI supports offline FIT replay; JSON normalization retry from Settings fetches again.

## Live acceptance checklist

- [ ] Owner accepts the actual personal API terms and confirms archive/export permissions. Use a dedicated staging key. Confirm any revocation is immediate on a trusted staging account. Keep coach denied for direct URLs, raw, GPS, export and actions.
- [ ] Verify plain JWT exchange, profile binding, key rejection/expiry, 401 retry, 429/Retry-After, network egress and scheduler non-overlap. Check sanitized status and no credential or source payload in logs.
- [ ] Compare freshness, coverage and captured first/last dates against Garmin Connect. Pause the scheduler mid-backfill, resume and compare record and content counts on a repeated window. Edit a recent and old activity, and validate both refresh paths. Inspect rates and storage before adjusting schedule.
- [ ] Compare calories, steps, HR samples, respiration, stress durations, sleep/naps/stages as available, HRV categories and baselines, running versus cycling VO₂, and activity-level lactate threshold HR. Validate the sleep score map key, generic VO₂ classification and sensor support. Check zero versus absent, overnight and travel dates and Saturday-first week.
- [ ] Check running, cycling, pool/open-water swimming, strength, multisport parent/children/transitions, indoor and unusual/custom sports. Compare file hashes, decoded GPS, specialized fields and older edits. Check no duplicate totals across activity parents and children.
- [ ] Check charts/filtering/navigation at phone and desktop sizes and with keyboard and touch. Test race, body, password and settings with both roles.
- [ ] Back up and restore in a private environment, revoke staging key when done, and verify scheduler behavior after a web/worker restart.

## Known deviations and open evidence

Public Swagger documents stage durations and naps but gives no hypnogram intervals, stress or respiration sample source, or explicit restlessness field. The UI shows documented observations and archives extra selected response fields. Sleep score `overall` is a provisional exact map-key selection and requires account verification. Public documentation gives no standalone lactate threshold history or universally historical zone boundaries. The view uses explicit activity-reported LTHR, and uses recorded zone durations when present. Device availability remains unverified.

Unknown sports and unsupported details render using original fields. Several advanced metrics and sport-specific visualizations remain generic, including exercise grouping by muscle, historical zone boundary interpretation, sleep-stage intervals and exact dynamic handling of some FIT developer fields. Date inputs use browser Gregorian pickers and dates render in Persian. Multi-source mixed completeness cannot be proven from undocumented arrays; unversioned shrinking samples are kept in the raw archive and do not replace the longer accepted series. The current structured layer uses shared record and sample tables rather than a separate table per metric/dataset, and retains FIT message arrays alongside their indexed samples. Health sweeps depend on an operator-supplied earliest date. Darkube scheduler availability, terms and real account behavior are live acceptance gates.

## Local validation recorded for this PR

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
