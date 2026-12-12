# Checkpoint ledger

| Gate | State | Depends on | Acceptance evidence or remaining work |
|---|---|---|---|
| CP-00 | PASS | — | Verified staging base, matching issue #81, versioned recovery files. Verified remote head and draft PR #85. |
| CP-01 | PASS | CP-00 | V1-AUDIT.md and isolated PostgreSQL 16 plus HTTP baseline. |
| CP-02 | PASS | CP-00 | SOURCES.md verifies producer behavior and records production evidence gaps. |
| CP-03 | PASS | CP-01, CP-02 | ARCHITECTURE.md defines the contract, query bounds and access model. |
| CP-04 | PASS | CP-02, CP-03 | [Production reconciliation](production-reconciliation.json): full 2026-12-12 report digest/size verified; 62 groups, 3,177 path observations, 15 unique fingerprints across 30 observations, all resolved and classified. All 15 stable paths included in regenerated baseline; final implementation revision `2bc8f9f` passed both hosted workflows. One mixed FIT event field is fail-closed. |
| CP-05 | PASS | CP-03, CP-04 | CP-05.1 typed, bounded keyset reads implemented. PostgreSQL 16 HTTP verification and 818,351-row synthetic indexed plans. |
| CP-06 | PASS | CP-02, CP-04, CP-05 | CP-06.1 scoped FIT links, session attributes and encoded multisport fixture. Live-mode fixture verified both sessions, lap links, file isolation and ordinal paging. |
| CP-07 | PASS | CP-02, CP-03 | CP-07.1 sleep normalizer and operator backfill implemented. Worker, backfill repeatability and future-date HTTP checks pass on synthetic data. |
| CP-08 | PASS | CP-03–CP-07 | Seven routes and V1/V2 compatibility passed with disposable DB and runtime grants. |
| CP-09 | PASS | CP-08 | Explicit publication allowlist, privacy controls, rate limits, concurrency and cancellation verified locally. |
| CP-10 | PASS | CP-08, CP-09 | Local benchmark, indexed plans and exact-cap application container benchmark passed in hosted CI. |
| CP-11 | PASS | CP-00–CP-10 | Requirement traceability, verified CI evidence and operations/MCP handoff published. Final implementation revision passed both checks; PR remains draft pending owner release decisions and explicitly withheld coverage. |

A partial slice does not pass its full gate. Independent work may continue with documented limitations.

## CP-04 resumption (2026-12-12)

- CP-04.1 report integrity and structural completeness: PASS (owner-supplied sanitized report, independently decoded; exact 477,314 bytes and digest).
- CP-04.2 historical/current count and fingerprint crosswalk: PASS for aggregate scope; 905 matching FIT indexed path/type histograms, no aggregate differences. Not current value/ordinal parity.
- CP-04.3 PASS: operator-local HMAC resolution identifies all 15 paths covering all 30 observations; stable decisions committed to `production-paths.json` and mapped in the reconciliation manifest. Five internal, three private, seven unverified. No new public projection.
- CP-04.4 mixed event field: existing SQL rejects non-string JSON and enum normalization rejects unreviewed strings; numeric variant withheld; live HTTP regression passed at `19c0680` and `2bc8f9f`. PASS.
- CP-04.5 exact baseline regenerated in hosted job 150539362463 (run 48945233985); verified unchanged existing source fingerprints, unchanged unrelated dataset hashes and exact +15 path delta with no projection changes. Final coverage, inventory, V1/V2, security and performance regressions passed on `2bc8f9f`. PASS. Do not repeat production collection or run migrations solely to resume.

CP-04 acceptance recorded 2026-12-12: [Setup validation](https://github.com/yashar-moghadam-nejad/Athlete-os/actions/runs/48945426158) and [Dependency security audit](https://github.com/yashar-moghadam-nejad/Athlete-os/actions/runs/48945426165) passed. All CP-00–CP-11 implementation checkpoints are PASS within their documented scope. This is not authorization for production migration, backfill, activation, merge or deployment.
