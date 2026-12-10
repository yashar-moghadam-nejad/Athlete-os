# Execution directive — Codex, interruption-safe delivery

Implement this specification, not merely a plan or a review. Work sequentially through the checkpoints in section 17 and continue autonomously until all feasible work is complete. A checkpoint is a durable recovery boundary, not a request for user approval. Preserve every requirement in sections 1–16. Section 17 supersedes only the original execution mechanics; it never relaxes security, privacy, resource, coverage, production-safety or V1 compatibility requirements.

Use one feature branch, one tracking issue and one PR for the entire task. Reuse matching existing artifacts if found; never create a duplicate. Do not merge or deploy. If work is interrupted, resume from the remote branch, committed specification and checkpoint ledger, not from conversational memory.

---

# Athlete OS V6 — Comprehensive Integration API V2

## 1. Repository and Workflow

Repository:
https://github.com/yashar-moghadam-nejad/Athlete-os

Target branch: `staging`

Create a dedicated feature branch:

`feature/v6-integration-api-v2`

Create a single tracking issue and a pull request targeting `staging`. Do not automatically merge or deploy the PR.

The manual production database investigation has been concluded. Do not repeat the entire investigation or initiate uncontrolled production database scans.

## 2. Primary Objective

Implement a comprehensive, secure, resource-efficient, read-only Integration API V2 that provides authorized AI consumers with access to every analytically meaningful data field currently stored in Athlete OS.

API V2 must operate independently alongside the existing operational API V1.

The scope includes every Garmin activity type, daily health, recovery, fitness, activity details, FIT messages, time-series data, body composition, competitions, and future supported datasets.

Do not limit implementation to running, cycling, swimming, or strength training.

## 3. Non-Negotiable Constraints

- Do not break, replace, redirect, or change the existing V1 contract.
- Preserve all existing authentication and authorization boundaries.
- Do not modify the existing MCP Site or plugin.
- Do not create another Darkube application, service, or database.
- Do not introduce Redis, external queues, additional infrastructure, or OpenAI API dependencies.
- Do not expose PostgreSQL directly.
- All integration endpoints must be read-only.
- Do not expose raw Garmin payloads or binary FIT files.
- Do not expose GPS coordinates, geographic traces, or information that enables geographic route reconstruction.
- Do not expose credentials, account records, security events, infrastructure identifiers, device serial numbers, or unauthorized personal identifiers.
- Do not modify the Athlete-OS-Knowledge repository.
- Do not execute production migrations, backfills, deployments, or database modifications without explicit owner approval.

## 4. Verified Investigation Baseline

Investigation completed on December 10, 2026.

Production container:

- CPU limit: 0.5 vCPU.
- Memory limit: 999,997,440 bytes.
- Observed memory usage: 261,955,584 bytes.
- No recorded OOM events.
- PostgreSQL maximum connections: 100.
- Observed database connections: 14.
- Garmin Samples table total size: 535,486,464 bytes.

Canonical data:

| Dataset | Records | Observed JSON paths |
|---|---:|---:|
| activity | 90 | 148 |
| detail | 90 | 173 |
| fit | 90 | 942 |
| catalog | 155 | 3 |
| fitness | 8 | 6 |
| health | 345 | 110 |
| heart | 79 | 18 |
| hrv | 72 | 28 |
| sleep | 60 | 123 |
| Body analyses | 3 | 43 |
| Races | 1 | 20 SQL columns |

JSON path counts include containers, metadata, null fields, and excluded fields. Non-FIT path counts originate from earlier investigation snapshots and must be reconciled with the actual implementation.

Total Garmin canonical records: 989.
Total Garmin archive records: 2,020.

## 5. Database Architecture

Primary analytical tables:

- `garmin_records`
- `garmin_samples`
- `garmin_archives`
- `garmin_files`
- `garmin_file_links`
- `body_analyses`
- `races`

Important Garmin record fields:

- athleteId
- dataset
- sourceKey
- date
- occurredAt
- observedAt
- providerVersion
- sourceHash
- parentId
- typeKey
- groupKey
- duration
- calories
- distance
- data

Important Garmin sample fields:

- athleteId
- dataset
- sourceKey
- series
- ordinal
- occurredAt
- value
- attributes

The Garmin Samples composite primary key is:

`athleteId, dataset, sourceKey, series, ordinal`

Inspect actual Prisma schema, indexes, query implementations, Garmin synchronization code, and parser implementations before making architectural decisions.

Use athlete-scoped indexed access paths and keyset pagination.

## 6. FIT Integration Requirements

The investigation verified:

- 90 FIT sources.
- 90 unique activity mappings.
- 40 message groups.
- 942 JSON paths.
- 818,351 samples.
- 818,351 exact attribute matches.
- Zero missing samples.
- Zero extra samples.
- Zero ordinal mismatches.
- Zero comparable timestamp mismatches.
- Zero missing FIT files.

All 818,351 FIT sample value columns were null.

The complete analytical content is stored in sample attributes.

The FIT canonical sourceKey is a composite identifier. It is not directly equal to the activity sourceKey. Use the actual parser and file-link implementation to define stable relationships.

Important FIT message groups:

- recordMesgs: 184,648
- sessionMesgs: 93
- lapMesgs: 531
- splitMesgs: 1,816
- splitSummaryMesgs: 152
- timeInZoneMesgs: 2,482
- lengthMesgs: 362
- setMesgs: 50
- eventMesgs: 420
- workoutMesgs: 5
- workoutStepMesgs: 15
- sportMesgs: 92
- zonesTargetMesgs: 92
- trainingSettingsMesgs: 92
- userProfileMesgs: 89
- gpsMetadataMesgs: 38,379

Observed numeric message groups:

22, 79, 113, 140, 141, 233, 288, 325, 326, 327, 394, 428, 499, 517, 534, 545.

Message 233 contains 301,781 samples.
Message 534 contains 276,596 samples.

Determine their actual semantics using the existing FIT parser, installed SDK profile, and authoritative documentation.

Do not invent semantics or units for unknown FIT fields.

Unknown fields must be explicitly classified and quarantined until their semantics and privacy implications are verified.

The observed 93 sessions across 90 FIT sources require support for multiple sessions per activity. Verify multisport relationships using the actual source code and representative synthetic fixtures.

Never decode a FIT file during an API request.

## 7. Sleep Coverage Defect

The latest production archive investigation confirmed that the following analytically meaningful information is not available in canonical sleep records:

| Field group | Canonical | Latest archive | Missing |
|---|---:|---:|---:|
| sleepNeed | 60 | 79 | 19 |
| nextSleepNeed | 60 | 79 | 19 |
| sleepAlignment | 59 | 76 | 17 |
| Positive nap days | 2 | 4 | 2 |

Sleep Need and Sleep Alignment must not depend on the existence of a complete nightly sleep record.

The nextSleepNeed calendar date was exactly one day after the source date in all 79 observations.

Investigate the existing parser and implement a V2-compatible solution that preserves these fields.

Prefer normalized, indexed analytical access. Avoid repeated archive scans during normal API requests.

Any required schema migration or historical backfill must be explicitly documented, resource-bounded, backward-compatible, tested, and submitted for owner approval before production execution.

## 8. Outstanding Investigation Findings

The following findings must be resolved or explicitly documented in the PR:

1. The final Heart Samples reconciliation was blocked by an unsafe execution plan. An earlier snapshot verified all 48,122 samples. The newer canonical snapshot contains 49,253 heart-rate measurements. Validate current behavior through the actual parser and bounded test fixtures.

2. Six Health archive records differed from canonical records. Differences were restricted to displayName and lastSyncTimestampGMT. Verify their semantics and privacy classification.

3. One health record had a date of December 11, 2026, which was in the future relative to the investigation date. Implement appropriate date validation and availability semantics. Do not fabricate completed-day data.

4. FIT archive records contain binary payloads. Parsed JSON-to-Samples integrity was verified, but independent binary decoding correctness was not established.

5. Full V1 source inspection and semantic validation could not be completed during the production investigation because GitHub access failed.

Complete source-based verification before implementing conflicting architectural assumptions.

## 9. Mandatory Field Registry

Implement a comprehensive, centrally maintained, machine-readable field registry.

Every discovered field must have an explicit classification:

- Exposed analytical field.
- Exposed derived or normalized field.
- Duplicate or alias.
- Internal metadata.
- Privacy-sensitive excluded field.
- Unsupported or unverified field requiring semantic investigation.
- Currently unavailable field.

For each exposed field, define:

- Stable public field name.
- Source dataset and source path.
- Data type.
- Unit.
- Semantic definition.
- Nullability.
- Supported activity types.
- Available operators.
- Available aggregations.
- Privacy classification.
- Data provenance.
- Retrieval method.
- Coverage and availability semantics.

Maintain a field-level coverage matrix in the repository.

Coverage must apply to source fields and parser-supported fields, not only a manually selected list of current metrics.

Do not expose the raw JSON document as a substitute for the field registry.

## 10. Schema Drift and Future Compatibility

Implement permanent automated field coverage verification.

Whenever Garmin synchronization, parser logic, FIT profiles, database fields, or supported activity types introduce new fields:

- Detect newly discovered paths.
- Compare them with the field registry.
- Identify unclassified fields.
- Fail the relevant CI coverage check when a field has no explicit classification.
- Never automatically publish unknown fields to AI consumers.

Provide a sanitized field-discovery mechanism for future production observations.

Support all activity types dynamically through the Garmin activity catalog.

Do not hardcode only the sports currently present in the athlete's history.

## 11. Proposed API V2 Endpoints

Design and implement the final API contract using these proposed endpoints:

- GET `/api/integration/v2/status`
- GET `/api/integration/v2/datasets`
- GET `/api/integration/v2/datasets/[dataset]`
- GET `/api/integration/v2/coverage`
- POST `/api/integration/v2/query`
- POST `/api/integration/v2/series`
- GET `/api/integration/v2/catalog`

Adapt endpoint organization where justified by the actual repository architecture.

Support:

- Field projection.
- Filtering.
- Date ranges.
- Exact activity type filters.
- Activity families.
- Activity-to-session relationships.
- Multisport parent and child relationships.
- Summary statistics.
- Safe aggregation.
- Keyset pagination.
- Time-series selection.
- Data availability and missing-data reporting.
- Explicit units and data provenance.
- Bounded response sizes.

Do not silently truncate analytical results.

Return explicit continuation cursors, partial-result indicators, and documented limits.

Distinguish zero, null, missing, unavailable, and excluded fields.

## 12. Resource Protection

The production application operates with only 0.5 vCPU and approximately 954 MiB of memory.

Initial proposed limits:

- Heavy requests in flight: 1.
- Lightweight requests in flight: 2.
- Database query concurrency per request: 1.
- PostgreSQL statement timeout: 1,500 ms.
- Request deadline: 5,000 ms.
- Standard query date range: maximum 90 days.
- Summary page size: maximum 100 records.
- Default sample page size: 256.
- Maximum sample page size: 1,000.
- Maximum selected fields: 40.
- Maximum serialized response size: 512 KiB.
- Initial rate limit: 30 requests per minute per credential.

These limits are provisional and must be validated.

Use the existing bounded database connection pool. Do not introduce unbounded pools.

Implement admission control, backpressure, cancellation, query complexity limits, and bounded pagination.

Resource protection must prevent AI requests from exhausting resources needed by the web application or Garmin synchronization worker.

Avoid:

- Unbounded queries.
- Whole-table scans on Garmin Samples.
- Loading complete FIT JSON documents during requests.
- Runtime FIT decoding.
- Unbounded JSON expansion.
- Unbounded Promise.all operations.
- Large in-memory sorting.
- OFFSET-based pagination for large time-series tables.
- Automatically executing arbitrary SQL or JSON paths supplied by consumers.

Do not use temporary investigation planner overrides as the normal production API strategy.

Validate query plans using realistic data distributions.

Do not perform load testing against production.

## 13. Security and Privacy

Preserve existing credential authentication, athlete scoping, access controls, read-only authorization, and audit mechanisms.

Verify that V2 cannot access another athlete's data.

Use strict allowlists for fields, operators, aggregations, datasets, and sorting.

Prevent inference or reconstruction of geographic routes from excluded fields.

Review nested FIT attributes and numerical message groups for location information, device identifiers, and other prohibited metadata.

Never expose raw payloads, database keys that reveal credentials, integration access tokens, or security records.

Do not log sensitive analytical payloads or credentials.

## 14. API V1 Compatibility

Before implementing V2:

- Inspect the entire existing V1 contract.
- Record its routes, schemas, limits, authentication behavior, and response semantics.
- Create or strengthen regression tests.

Existing deployed V1 routes include:

- `/api/integration/v1/status`
- `/api/integration/v1/datasets`
- `/api/integration/v1/datasets/[dataset]`
- `/api/integration/v1/query`

V1 must remain fully operational and unchanged from the existing MCP consumer's perspective.

V2 must be independently deployable and testable.

## 15. Testing and Acceptance Criteria

Implement comprehensive automated tests for:

- V1 regression compatibility.
- V2 authentication.
- Athlete isolation.
- Field coverage.
- Schema drift.
- Dataset discovery.
- Activity taxonomy.
- Multisport relationships.
- FIT message retrieval.
- FIT attributes and ordinal semantics.
- Sleep partial-record recovery.
- Heart and HRV reconciliation.
- Units and normalization.
- Null and missing-data semantics.
- Cursor pagination.
- Aggregations.
- Response-size limits.
- Query complexity limits.
- Rate limits.
- Concurrent request limits.
- Timeout and cancellation behavior.
- Resource protection.
- Sensitive field exclusion.
- Geographic data exclusion.
- Malicious query inputs.

Use synthetic fixtures and representative non-sensitive test data.

Validate performance in a controlled environment configured to resemble the production resource limits.

Do not run uncontrolled production benchmarks.

## 16. Required Deliverables

The PR must include:

1. Existing V1 contract audit.
2. API V2 architecture document.
3. Complete machine-readable field registry.
4. Field-level coverage matrix.
5. Dataset and relationship documentation.
6. Implemented V2 endpoints.
7. Security and privacy controls.
8. Resource protection controls.
9. Permanent field coverage CI checks.
10. Automated regression and integration tests.
11. Migration and backfill requirements, if any.
12. Deployment and rollback instructions.
13. MCP integration contract for the subsequent project phase.
14. Explicit unresolved issues and unsupported field classifications.

Do not claim full coverage if any field remains unclassified or any required validation is blocked.

## 17. Execution Strategy — Durable Checkpoint Protocol

### 17.1 Operating rules

- Read repository instructions (including applicable AGENTS.md files), inspect actual Git state, relevant existing PRs/issues, repository conventions, package manager and test tooling first.
- Reuse `feature/v6-integration-api-v2` if it exists. Otherwise create it from the current remote `staging` after fetching. Verify its relationship to `staging`. Do not reset, force-push, overwrite unrelated work, delete branches, or change other repositories. Never silently repurpose the older V6 branch or PR.
- Use one tracking issue and one draft PR targeting `staging`; link them. Reuse exact matching existing issue/PR. Do not open additional PRs for checkpoints. If remote operations are unavailable, document the exact blocker and retain recoverable local work; never report an unverified push, issue, or PR.
- Work in dependency order, use bounded investigation and test runs, avoid repeating completed work, and make justified conservative decisions without asking for minor confirmations.
- Do not access production for investigation, load tests, migrations, backfills, writes or deployment. Do not modify the MCP Site/plugin or Knowledge repository. Existing V1 and web/sync operations must remain protected. These rules apply from the first checkpoint, not just the final security audit.
- Perform only repository-local/synthetic or isolated non-production tests unless the owner explicitly authorizes a particular production action. A blocker in one independent workstream must not stop other safe, feasible work.
- Do not assume any visibility into the remaining Codex allowance. Save progress continuously; never rely on a graceful warning before quota exhaustion.

### 17.2 Durable state files (create at CP-00)

Use `docs/v6-integration-api-v2/` (or the existing documentation convention if it requires another path; record the actual path in the issue/PR). Keep these versioned artifacts on the same feature branch:

- `SPEC.md`: the complete original requirements, investigation baseline, and this execution protocol; preserve the supplied specification faithfully. Do not weaken it to match the implementation.
- `CHECKPOINTS.md`: a ledger containing CP-00 through CP-11, status (NOT_STARTED, IN_PROGRESS, PASS, BLOCKED, or FAIL), dependencies, acceptance criteria, evidence references, and remaining work.
- `HANDOFF.md`: compact current state, current checkpoint/substep, verified previous commit SHA or remote reference, exact next action, relevant changed files, commands/results, blockers, and outstanding decisions.
- `DECISIONS.md`: architecture decisions, trade-offs, assumptions, alternatives and unresolved questions.
- `VALIDATION.md`: actual commands, test outcomes, evidence file references, environmental limitations and failed/skipped checks. Distinguish measured results from estimates.

Keep the ledger compact and use separate versioned evidence files where appropriate. Never store credentials, private raw Garmin records, raw FIT contents, prohibited identifiers or personal location data in Git, issues, test output or handoff files. Use sanitized or synthetic evidence. Record actual commit IDs in subsequent handoff/PR updates, not an impossible self-referential SHA inside its own commit.

### 17.3 Mandatory checkpoint procedure

For every checkpoint, and each substantial substep within a large checkpoint:

1. Read `HANDOFF.md`, `CHECKPOINTS.md`, `SPEC.md` as needed, and verify Git state. Mark the current substep IN_PROGRESS and persist the intended next action before beginning a long operation.
2. Implement a small, coherent, independently recoverable slice. Keep the code buildable where feasible. Do not accumulate an entire phase in uncommitted changes.
3. Run relevant focused tests and checks; record exact outcomes, including failures, timeouts or skipped tests. Run bounded commands and avoid unnecessary full-suite repetition.
4. Update the ledger, handoff, decisions and validation evidence. If interrupted mid-phase, record what is implemented versus verified, and the exact next action.
5. Commit scoped changes with a descriptive message, e.g. `v6(CP-04): classify activity fields`. Push to the same feature branch at each recoverable slice and at least at every checkpoint completion. Verify the remote ref matches the pushed commit. If a push is blocked, record the blocker and do not claim remote recoverability.
6. Update the tracking issue or draft PR with a compact checkpoint summary and evidence links at major boundaries. Do not spam the issue after every small commit. The committed ledger is the primary recovery source.
7. Mark PASS only when the checkpoint acceptance conditions have actual supporting evidence. Mark FAIL or BLOCKED otherwise, document exact gaps, and proceed only with independent work that does not rely on an unsatisfied gate. A work-in-progress commit is not a passing checkpoint.
8. Continue to the next feasible checkpoint automatically. Do not stop merely to request approval for routine engineering decisions.

Split any large checkpoint into numbered substeps (e.g. CP-04.1, CP-04.2) with the same recovery procedure. Save partial work before starting long-running tests, large refactors, or external operations. If the environment allows only local commits, preserve them and explicitly explain the recovery limitation. Never bypass safety or approval controls to push.

### 17.4 Checkpoints and acceptance gates

| Checkpoint | Required work | Gate / durable output |
|---|---|---|
| CP-00 Repository bootstrap | Inspect repository instructions and Git state; find or create branch, tracking issue, and draft PR; commit the specification and state files; record base SHA and toolchain. | Branch and recovery files established; remote state and issue/PR links verified or blockers explicitly recorded. |
| CP-01 V1 contract audit | Inspect all V1 routes, schemas, authentication, limits, response semantics and shared helpers; capture baseline tests and create regression fixtures. | V1 contract audit, reproducible baseline and regression test evidence; pre-existing failures distinguished from regressions. |
| CP-02 Source and schema reconciliation | Reconcile investigation evidence with Prisma schema, indexes, sync/parsers, catalogs, archives, FIT file links, and existing query implementations. Inspect all relevant producer paths. | Source inventory, relationship map, verified/unknown discrepancy log and field discovery method; no production scan. |
| CP-03 V2 architecture | Define API contract, projection, pagination, errors, units, provenance, null/availability semantics, security model, query cost, resource budget, admission control and migration strategy. | Versioned architecture and contract with V1 independence, privacy and performance design; risk decisions documented. |
| CP-04 Field registry and coverage | Build the machine-readable registry and coverage matrix for every source/parser-supported field, all activity types and FIT groups; explicitly classify unknown/excluded fields; implement drift checks and sanitized discovery. | Registry and coverage reports with exact denominators and classifications; CI rejects unclassified fields; no unverified data exposure. Split into dataset-level commits. |
| CP-05 Data access layer | Implement athlete-scoped indexed retrieval, keyset pagination, strict projection/filter/aggregate allowlists, bounded execution, deadlines/cancellation, pool usage and backpressure foundations. | Synthetic integration tests and representative non-production query plans; resource safeguards enforced before exposing endpoints. |
| CP-06 FIT and multisport | Resolve activity/file/source mapping, multi-session relationships, attribute-based sample retrieval, message definitions and units; investigate numerical groups with SDK/profile/docs; enforce privacy exclusions. | Synthetic fixtures and reconciliation tests; unknown fields quarantined; no runtime FIT decoding or raw/GPS exposure. |
| CP-07 Data coverage defects | Address Sleep Need/Alignment/nap defects, heart/HRV semantics, Health metadata and future-date handling. Create backward-compatible migration/backfill plans and test fixtures where needed. | Code/tests and explicit production approval requirements; do not execute production migrations/backfills or imply historical completeness before approval. |
| CP-08 V2 endpoints | Implement status, discovery, coverage, query, series and catalog routes (or justified contract equivalents); enforce authentication, scoping, strict allowlists, response bounds and explicit continuation from the first implementation. | End-to-end contract tests for all endpoints, including errors and missing/partial data; V1 regressions checked. |
| CP-09 Security and resource protection audit | Harden and verify authorization, isolation, nested FIT privacy, geographic exclusion, malicious input, audit redaction, admission, rate/concurrency limits, cancellation, query complexity and serialization budgets. | Adversarial tests and security/resource review; no unresolved release-blocking risk presented as accepted. |
| CP-10 Testing and performance | Execute full relevant regression/integration suite and controlled realistic benchmarks with production-like 0.5 vCPU and memory constraints where feasible. Evaluate proposed limits and tune conservatively. | Actual results, query plans, resource measurements and workload descriptions. Record unavailable controls/measurements as limitations, not fabricated passes. No production benchmark. |
| CP-11 Final audit and PR | Reconcile every requirement in sections 1–16 with implementation and evidence; verify final Git/CI/PR state, coverage, migration/backfill approval requirements, deployment/rollback docs, MCP handoff contract, and limitations. | Final readiness assessment, linked PR and evidence, honest pass/fail/blocked matrix. No merge/deploy. Keep PR draft if release-blocking work remains; otherwise mark ready for review if permitted. |

Requirements spanning multiple checkpoints (particularly privacy, V1 compatibility, resource limits and drift) are cross-cutting invariants, not work that can be deferred until CP-09 or CP-10. If later discoveries invalidate an earlier checkpoint, reopen it in the ledger, correct downstream assumptions and rerun affected checks. Do not recreate the full production investigation.

### 17.5 Resume behavior

A new Codex session may receive only a short resume prompt. Treat the committed `SPEC.md` and verified Git state as the source of truth. Fetch remote state, identify the existing issue/PR/branch, inspect local uncommitted changes and differences from remote, read the ledger and handoff, and resume the earliest feasible incomplete substep. Do not repeat PASS checkpoints unless a documented change invalidates evidence. Do not blindly overwrite local edits or assume unpushed work exists remotely.

If no remote checkpoint is available, inspect any accessible original workspace and recover its local work without destructive operations. If the full specification cannot be recovered, do not invent missing requirements: report that blocker and request the original specification only if required to continue safely.

### 17.6 Completion report

Finish with:
- actual branch, tracking issue and PR URL, latest verified remote commit;
- CP-00–CP-11 status matrix, including actual CI/test results and validation gaps;
- field coverage and explicit unknown/excluded/unavailable counts with their denominators;
- V1 compatibility, security/privacy and production-like performance evidence;
- required migrations/backfills, their approval status and deployment/rollback instructions;
- MCP V2 integration contract for the next phase (no MCP modifications now);
- unresolved issues, decisions made, and readiness verdict.

Do not claim full analytical coverage or deployment readiness when critical checks are unverified. Do not merge or deploy. Continue independently feasible work even if one requirement remains blocked.
