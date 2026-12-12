# Release assessment

**Draft. Production release is blocked.** The V2 API and its synthetic verification are available for code review. A sanitized production field/type inventory and reconciliation are required before claiming comprehensive analytical coverage. Production migrations, historical recovery, and live activation require separate approval.

| Specification | Evidence and remaining work |
|---|---|
| 1. Repository and workflow | Dedicated branch, issue #81 and draft PR #85 targeting staging. [Ledger](CHECKPOINTS.md) |
| 2. Primary objective | Versioned read-only analytical contract and registered datasets. Full production analytical coverage remains open. [Architecture](ARCHITECTURE.md) |
| 3. Constraints | Athlete-bound reads and existing infrastructure, strict field allowlists, independent V1 and additive migrations. [Security](SECURITY.md) |
| 4. Investigation baseline | Historical owner evidence preserved in SPEC.md. Local synthetic numbers report a separate workload. Exact production paths/types and counts remain unreconciled. [Sources](SOURCES.md) |
| 5. Database architecture | Scoped canonical records, FIT links and Samples keyset reads. Exact-day archive access exists only in operator repair. [Architecture](ARCHITECTURE.md) |
| 6. FIT | Real SDK on a synthetic fixture verifies independently decoded two-session FIT and indexed attribute retrieval. Sixteen opaque numeric groups and production binary parity remain unresolved. [Sources](SOURCES.md) |
| 7. Sleep | Separate normalized daily sleep context, source/target date validation and nap ordinals. Historical coverage requires approval and backfill. [Operations](OPERATIONS.md) |
| 8. Outstanding findings | Both Heart date shapes and ordinal gaps tested. The 49,253 production Heart measurement total remains unreconciled. Six historical Health differences involved a private display name and internal provider sync metadata. Future Health is rejected as a completed observation. Synthetic FIT and V1 contract audits passed. [Sources](SOURCES.md) |
| 9. Registry | Typed publication allowlists, source path classifications, units and provenance. Runtime projection counts and source inventory denominators are available independently. [Coverage](COVERAGE.md) |
| 10. Drift | Producer/SDK/schema fingerprints, required registry comparisons and offline redacted shape discovery. The read-only inventory collector passed a disposable PostgreSQL 16 test against the pre-V2 schema. Authorized production collection remains an operator prerequisite. [Runbook](PRODUCTION-INVENTORY.md) [Coverage](COVERAGE.md) |
| 11. Endpoints | Seven authenticated V2 endpoints, typed filters, aggregation, scope-bound file/source references and pagination over bounded pages. [Consumer contract](MCP-CONTRACT.md) |
| 12. Resource protection | Concurrency, fixed-window rate, size limits, timeout behavior, indexed plans and disposable workload. [Performance](PERFORMANCE.md) |
| 13. Security and privacy | Strict scope and Garmin consent, credential version isolation, typed scalar SQL projection, redacted audit and no public absolute FIT track. [Security](SECURITY.md) |
| 14. V1 compatibility | Baseline and post-change V1 HTTP suite, additive scope migration upgrade test. [V1 audit](V1-AUDIT.md) |
| 15. Testing | Isolated V1/V2 HTTP, role-isolated database tests, adversarial controls and runtime performance evidence. [Validation](VALIDATION.md) |
| 16. Handoff | Technical contracts, outstanding report, operational prerequisites, rollout/rollback and MCP contract reviewed together. [Handoff](HANDOFF.md) |

## Open release gates

- Classify the actual stored production field/type inventory, including parser-only paths, arrays and FIT extensions. Reconcile it against this registry using redacted evidence. Opaque numeric FIT groups require authoritative semantics and privacy review before publication.
- Confirm the historical Heart count with a bounded reviewed method if production parity is required. The fixture establishes parser behavior. It does not establish a production count.
- Approve the additive index and credential-scope migrations, historical sleep recovery and live activation individually. Verify post-rollout inventory and web/worker behavior in the authorized environment.
- Review the [consumer contract](MCP-CONTRACT.md) before the subsequent MCP integration phase.
