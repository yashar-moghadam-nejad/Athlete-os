# Checkpoint ledger

| Gate | State | Depends on | Acceptance evidence or remaining work |
|---|---|---|---|
| CP-00 | IN_PROGRESS | — | Verified staging base, matching issue #81, versioned recovery files. Confirm remote head and draft PR. |
| CP-01 | NOT_STARTED | CP-00 | V1 source audit, baseline and compatibility tests. |
| CP-02 | NOT_STARTED | CP-00 | Source inventory, relationships and reconciliation. |
| CP-03 | NOT_STARTED | CP-01, CP-02 | V2 contract and versioned architecture. |
| CP-04 | NOT_STARTED | CP-02, CP-03 | Field decisions, counts, discovery and drift checks. |
| CP-05 | NOT_STARTED | CP-03, CP-04 | Scoped indexed reads and controlled query plans. |
| CP-06 | NOT_STARTED | CP-02, CP-04, CP-05 | FIT linking, fields and multisport fixtures. |
| CP-07 | NOT_STARTED | CP-02, CP-03 | Sleep, heart, HRV and health fixes or verified limitations. |
| CP-08 | NOT_STARTED | CP-03–CP-07 | Authenticated bounded endpoints and contract tests. |
| CP-09 | NOT_STARTED | CP-08 | Privacy, isolation, adversarial and budget validation. |
| CP-10 | NOT_STARTED | CP-08, CP-09 | Regression suites and constrained performance evidence. |
| CP-11 | NOT_STARTED | CP-00–CP-10 | Requirement traceability, operations/MCP handoff and PR state. |

A partial slice does not pass its full gate. Independent work may continue with documented limitations.
