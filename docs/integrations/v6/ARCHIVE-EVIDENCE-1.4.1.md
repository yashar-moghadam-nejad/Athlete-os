# V6 roadmap 1.4.1 — owner-local archive coverage evidence
Date: 2026-12-08. Reviewed PR #82 head 18c427ae76d673603758d49a644a43ad06d90632. Portable archive collector installer: scripts/provider-archive-coverage-paste.sh. Verified installer payload Git blob: 9dd258d49f5e5f7b5c458670b7fbe2c46110f726.
Evidence source: operator-reported count-only output from the existing V5 runtime; installer integrity check and eight self-tests reported successful. Not an independent database inspection. No raw payloads, identifiers, dates of individual activities or credentials included. No write, replay, migration, deploy or scope activation performed.

## Archive coverage
Collector reported complete=true; 1,949 archive revisions scanned. Occurrences are counted per archive revision, not unique records or days.

| Dataset | Archive revisions | Expected record occurrences | Present occurrences | Same source hash occurrences | No normalized record / empty payload revisions |
|---|---:|---:|---:|---:|---:|
| activity | 18 | 181 | 181 | 83 | 8 |
| catalog | 1 | 155 | 155 | 155 | 0 |
| detail | 86 | 86 | 86 | 83 | 0 |
| fitness | 343 | 7 | 7 | 7 | 336 |
| health | 361 | 361 | 361 | 343 | 0 |
| heart | 356 | 87 | 87 | 76 | 269 |
| hrv | 345 | 70 | 70 | 70 | 275 |
| sleep | 353 | 87 | 61 | 58 | 266 |
| fit | 86 | n/a | n/a | n/a | n/a |
| Total | 1949 | 1034 | 1008 | 875 | 1154 |

The HRV empty-payload count comprises 275 zero-byte responses, not normalization failures. The sleep total comprises 61 session-bearing revisions, 26 metadata-only revisions with missing expected sleep_metadata rows, and 266 revisions yielding no normalized record. No normalization failure, oversized payload or unknown dataset counts were reported. All non-sleep expected record occurrences were present. Overall expected-occurrence presence 1008/1034 (97.49%). Distinct missing day count remains unknown. A matching record or hash is not field-level completeness; mismatches may reflect legitimate merges or revisions. Empty/no-normalized-record does not prove absence of useful unprojected fields. The scanner does not scan every archive-only path/type or compare all values.

## FIT
86 archive revisions, 83 distinct subjects checked, 83 linked files. Zero subjects without links or decoded records, zero failed links, zero decoded links missing records or samples, zero subjects with multiple decoded records. All 83 scanned subjects had a decoded record and at least one indexed sample. Subject-level coverage only, not mapping individual ZIP revisions to FIT files, sample ordinal/value equality, or unknown-field semantics. No observed need to merge multiple FIT files; retain future detection and fail-closed behavior.

## Decisions
- Preserve separate sleep_metadata snapshot storage and guarded latest-revision recovery primitive from 1.4. Do not manufacture sleep sessions.
- Before production backfill, assess unique eligible request days, latest revision kind, ties, existing newer metadata, identity/hash validity. The 26 missing occurrences are not automatically 26 insertable rows. Use only synthetic/disposable DB validation until separately authorized deployment and recovery.
- Review archive-only field shapes and non-record-bearing responses locally, including fitness wrappers and sleep metadata. Need path/type-level classification or justified exclusions before inventory completion.
- FIT unknown numeric fields and 110 pending semantic paths remain open; earlier shape audit zero sample-count mismatches is separate evidence. Rerun final normalized shape and sample audit against final contract.
- Keep API live provider denial, inventory status and release gate unchanged.

## CI checkpoint
For commit 18c427ae76d673603758d49a644a43ad06d90632, Dependency security audit passed (run 47995511340); setup validation run 47995511368 reported lint and Garmin test suite passed, build still in progress at observation, API governance job failed at the release coverage gate. Full deployment validation not yet confirmed. No merge or deployment.

Next: targeted read-only archive coverage at unique-day and path/type granularity; do not declare phase 1.5 or release complete based on occurrence counts alone.
