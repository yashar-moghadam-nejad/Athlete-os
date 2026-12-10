# Checkpoint ledger

| Gate | State | Depends on | Acceptance evidence or remaining work |
|---|---|---|---|
| CP-00 | PASS | — | Verified staging base, matching issue #81, versioned recovery files. Verified remote head and draft PR #85. |
| CP-01 | PASS | CP-00 | V1-AUDIT.md and isolated PostgreSQL 16 plus HTTP baseline. |
| CP-02 | PASS | CP-00 | SOURCES.md verifies producer behavior and records production evidence gaps. |
| CP-03 | PASS | CP-01, CP-02 | ARCHITECTURE.md defines the contract, query bounds and access model. |
| CP-04 | BLOCKED | CP-02, CP-03 | COVERAGE.md, typed registry, and CI guard for known sources. Exact production path inventory remains unavailable. |
| CP-05 | IN_PROGRESS | CP-03, CP-04 | CP-05.1 typed, bounded keyset reads implemented. CP-05.2 local SQL plans to be verified. |
| CP-06 | IN_PROGRESS | CP-02, CP-04, CP-05 | CP-06.1 scoped FIT links, session attributes and encoded multisport fixture. SQL and HTTP verification pending. |
| CP-07 | IN_PROGRESS | CP-02, CP-03 | CP-07.1 sleep normalizer and operator backfill implemented. CP-07.2 worker, backfill and future-date SQL/HTTP checks pending. |
| CP-08 | IN_PROGRESS | CP-03–CP-07 | Authenticated bounded endpoints and contract tests. |
| CP-09 | NOT_STARTED | CP-08 | Privacy, isolation, adversarial and budget validation. |
| CP-10 | NOT_STARTED | CP-08, CP-09 | Regression suites and constrained performance evidence. |
| CP-11 | NOT_STARTED | CP-00–CP-10 | Requirement traceability, operations/MCP handoff and PR state. |

A partial slice does not pass its full gate. Independent work may continue with documented limitations.
