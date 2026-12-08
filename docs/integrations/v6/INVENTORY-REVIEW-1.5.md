# V6 roadmap 1.5 — reconciled inventory, not release approval

Date: 2026-12-08. Reviewed head 9d9d0cc52dade84a60e70b8c7110645db759ede2. All 958 historically unreviewed normalized paths reconciled against the authoritative 3,584-path contract and the 116-dataset runtime inventory. Each path is represented in INVENTORY-DECISIONS-1.5.json with status, evidence, rationale and next action. All existing ledger mappings were checked against registered V2 fields (253 mapping references). This is a conservative current-scope decision record, not full semantic completion.

| Ledger status | Before | After |
|---|---:|---:|
| projection-only |253|253|
| structural |71|71|
| excluded |524|534|
| pending |110|100|

Ten local clock paths changed from pending to excluded in both ledger and runtime shape contract; all have existing typed GMT counterparts. Audit found 5,654 paired observations, 5,653 with plausible quarter-hour offset. Exclusion is the current UTC/recorded-date policy, not proof of exact duplicate equivalence or a correction of the single anomaly. Preserve original payloads. No external projection for unqualified local clocks; re-open for explicit timezone-aware analysis if necessary. No registry, scope, OpenAPI, API implementation, migration, ingestion behavior, or release-gate weakening.

## Pending decisions (100)
- 8 sleep qualifierKey fields: 464/464 observed candidate enum matches. Ready for synthetic/dormant closed enum implementation; unknown codes null, no inferred score thresholds.
- 7 conditional candidates: 3 FIT-correlated running measurements, start timestamp precision/coverage, timezone context, owner-scoped Body Battery activity join, fitness sport vocabulary. Require listed checks before approval; compare existing projections to avoid duplication.
- 7 null-only deferrals.
- 78 other semantic holds (units, feedback codes, taxonomy parity, enum vocabulary, timestamps). A zero-only sample or code-like string is not verified meaning.
- Original 524 exclusions unchanged: 130 priority candidate paths, 214 opaque-message paths, 14 internal lineage paths, 166 restricted/nonanalytical paths. No numeric FIT semantics newly established.

## Archive closure
All 28 additional schema differences explicitly recorded: 2 fitness wrapper/null-only, 10 heart additional null, 16 sleep additional null. 1,008 matched record comparisons had no path/type gaps; global matched path presence 604/606. No value/ordinal equality claim. 21 unique latest metadata days eligible at scan time, 2 superseded; no recovery or production write. Future synthetic typed sleep metadata design must avoid fabricated sleep sessions and avoid exposing raw archive content.

## Release state and next work
Inventory remains runtime-preview; current contract hash c900a7ad09d13aebb3e774990f9d4d587848055d; actual_stored_data_review pending and evidence null. Do not use prior audit hash as final proof. Retain original V5 compatibility and provider live deny; no merge/deployment. Stage 2 can implement the 8 bounded enum fields and validate the 7 conditional candidates, but cannot claim all pending semantics resolved. Unknown paths remain fail-closed. Rerun final local audit after contract changes and obtain required approval separately.
