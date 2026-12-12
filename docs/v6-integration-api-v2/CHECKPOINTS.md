# Checkpoint ledger

| Gate | State | Depends on | Acceptance evidence or remaining work |
|---|---|---|---|
| CP-00 | PASS | — | Verified staging base, matching issue #81, versioned recovery files. Verified remote head and draft PR #85. |
| CP-01 | PASS | CP-00 | V1-AUDIT.md and isolated PostgreSQL 16 plus HTTP baseline. |
| CP-02 | PASS | CP-00 | SOURCES.md verifies producer behavior and records production evidence gaps. |
| CP-03 | PASS | CP-01, CP-02 | ARCHITECTURE.md defines the contract, query bounds and access model. |
| CP-04 | BLOCKED | CP-02, CP-03 | [Production inventory](PRODUCTION-INVENTORY.md) and 539 historical withheld decisions verified against disposable PostgreSQL 16. Current sanitized production manifest and its reviewed reconciliation remain due. |
| CP-05 | PASS | CP-03, CP-04 | CP-05.1 typed, bounded keyset reads implemented. PostgreSQL 16 HTTP verification and 818,351-row synthetic indexed plans. |
| CP-06 | PASS | CP-02, CP-04, CP-05 | CP-06.1 scoped FIT links, session attributes and encoded multisport fixture. Live-mode fixture verified both sessions, lap links, file isolation and ordinal paging. |
| CP-07 | PASS | CP-02, CP-03 | CP-07.1 sleep normalizer and operator backfill implemented. Worker, backfill repeatability and future-date HTTP checks pass on synthetic data. |
| CP-08 | PASS | CP-03–CP-07 | Seven routes and V1/V2 compatibility passed with disposable DB and runtime grants. |
| CP-09 | PASS | CP-08 | Explicit publication allowlist, privacy controls, rate limits, concurrency and cancellation verified locally. |
| CP-10 | PASS | CP-08, CP-09 | Local benchmark, indexed plans and exact-cap application container benchmark passed in hosted CI. |
| CP-11 | PASS | CP-00–CP-10 | Requirement traceability, verified CI evidence and operations/MCP handoff published. PR stays draft while CP-04 is blocked. |

A partial slice does not pass its full gate. Independent work may continue with documented limitations.
