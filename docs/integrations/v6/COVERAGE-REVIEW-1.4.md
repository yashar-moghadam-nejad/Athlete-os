# Roadmap 1.4 — ingestion and archive coverage (implementation checkpoint)
 
No production database access, replay, deployment, migration, scope activation or API route changes. Source review at 40b667d6f3baa31c1eb35cc962437495d97da81c. Garmin worker archives exact response bytes before normalization; normalized records merge revisions, samples are rebuilt transactionally, FIT files are content-addressed and linked by athlete/activity/hash. Source coverage differs from API coverage.
 
## Implemented
- Metadata-only Sleep Need / Next Sleep Need / Sleep Alignment responses get an internal `sleep_metadata` record keyed by request day, with only the three nonempty objects, after the existing sleep normalizer accepts an empty session. No fabricated session ID, occurredAt, samples or new job. Existing session counters/status (no_data when no measurement) and V5/V6 sleep readers remain unchanged. The snapshot replaces previous metadata from that request day; archives retain revisions. Nested recommendation dates are not inferred from request day.
- Shape collector and worker review the internal metadata record against the existing sleep path contract; new keys/types remain review-required. No new external dataset or scope.
- Root-local archive coverage script checks archived JSON normalization expectations against same-athlete records, counts metadata-only missing records, unparsed/null/empty payloads, and FIT links/decoded-record/sample presence. It compares record existence and source hash separately; multiple archive revisions may legitimately map to one merged record. FIT results are grouped by activity, not incorrectly attributed to a particular ZIP response. Read-only repeatable-read transaction, bounded rows/time/statement budget, no raw bytes returned to JS or raw values in output. Script is packaged for reviewed future operator use; no run on production here.
- FIT re-decoding now replaces the exact snapshot for the same file hash, rather than merging old decoder fields. Indexed samples are rebuilt transactionally on changes. Existing `reprocessFit` already verifies original file length/hash and re-decodes retained bytes; do not run it on production yet.
- Internal `reprocessSleepMetadata(db, athleteId, day)` is an unwired, explicit recovery primitive, not a route or CLI. It locks the connection, selects the latest unambiguous archive revision, verifies the archive bytes/hash and available provider identity, enforces a 2 MiB bound, and refuses to replace a newer snapshot. It uses the original archive observation timestamp and does not change jobs. A newer measured/empty response is not replaced with older metadata.
- Synthetic unit and disposable PostgreSQL regression assertions added for metadata-only rows, no fabricated sleep sessions/samples, owner isolation, idempotent archive recovery, read-only SQL coverage counts and removal of stale FIT fields.
 
## Remaining gaps and constraints
1. Existing metadata-only archives still need count-only owner-local assessment and a separately authorized recovery execution. The recovery primitive is not a bulk runner, is not wired to CLI/API, and does not resolve older metadata superseded by later empty/session revisions. No automatic replay is performed.
2. FIT archive failures, missing file links, decoded records missing samples, multiple distinct decoded files per activity and unknown numeric fields need actual local counts. Current V6 reader picks one decoded revision; different files may be revisions or distinct segments. Do not combine without documented source/segment semantics or assume each ZIP hash maps to one file hash. Existing full shape collector checks series cardinalities, not content equality.
3. Archive coverage report checks record existence, not complete field-by-field coverage; fitness wrapper extras, unmeasured heart records, malformed payloads and unsupported shapes need review. A null parsed payload with nonempty bytes does not distinguish JSON null from parse failure. No raw archives are published.
4. Unknown FIT fields from 1.3 and pending fields from 1.2 remain denied. Public API registry, migration and release gate unchanged. Final actual coverage evidence remains missing.
 
## Future operator command (only after reviewed bundle is available)
```sh
node /opt/athlete-admin/scripts/provider-archive-coverage.mjs --confirm-local-audit
```
The current V5 deployment does not necessarily contain this script or its pinned decoder dependencies. Do not deploy just to run it; prepare a separately verified portable package if needed. Do not send raw reports or credentials.
 
## Verification
Tests added but not yet executed in this checkpoint; confirm actual CI and disposable DB tests. No release approval.
