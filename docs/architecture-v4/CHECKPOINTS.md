# V4 checkpoints

Record scope, dependencies, acceptance, findings, changes, validation, commit, blockers and next action under each checkpoint. See [current state](CURRENT_STATE.md).

## AR-00 — Initialization

Status: COMPLETED

- Objective and scope: verify upstream, reserve the branch and issue, and commit and push the eleven checkpoint files.
- Dependencies: GitHub and clean staging checkout.
- Acceptance: remote ref matches local baseline, V3 is merged, no conflicts, and initialization is pushed.
- Findings: PR #51 merged into staging at 2026-12-05 18:11:07 UTC. Its merge commit is current staging, `5b676e5eec0199445dd29c423ac3794d8bd14021`. GitHub reported zero open PRs. The requested remote feature ref was absent. Opened [#52](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/52).
- Implementation and files: eleven Markdown records under `docs/architecture-v4/`.
- Validation: `git ls-remote`, `gh pr view 51`, `gh pr list`, `git status --short --branch`, and `git diff --cached --check`.
- Commit: `docs: initialize Athlete OS V4 checkpoints` on the working branch.
- Remaining work and next action: initialization pushed at `d37f634`; inventory source, scripts, migrations, tests, and docs.
- Known blockers: none observed.

## AR-01 — Repository audit

Status: COMPLETED

- Objective, scope and dependencies: Inventory App Router, modules, dependencies, DB, auth, worker, tests, deploy and history; requires AR-00.
- Acceptance criteria: Document boundaries and actual evidence; inventory source/SQL/workflows/entry points, and record tests and source findings.
- Findings, implementation and files: AUDIT_REPORT.md; relative dependency scan of 96 final source files found no cycles.
- Validation commands and actual results: `rg --files`, source and migration reads, `git log`, TS relative import scan.
- Commit, remaining work, blockers and next action: `4391646`; audit recorded and verified. Linked debt remains tracked in AR-02.


## AR-02 — Scope and technical debt

Status: COMPLETED

- Objective, scope and dependencies: Reconcile scope, priority and impact from AR-01.
- Acceptance criteria: Publish one current scope and classify evidence, risks, effort and priority.
- Findings, implementation and files: CURRENT_SCOPE.md, TECHNICAL_DEBT.md, archive index. Reconciled V3 with planner retirement and recorded risk classifications.
- Validation commands and actual results: Read scope override, BRD/design, Garmin/V3 docs and staging diff; HTTP training route 404.
- Commit, remaining work, blockers and next action: `30a6352`; V4 changes address prioritized service and packaging issues. Deferred items remain in debt inventory.


## AR-03 — Performance baseline

Status: COMPLETED

- Objective, scope and dependencies: Baseline current staging before application edits; requires AR-00.
- Acceptance criteria: Run baseline checks and reproduce measurable route, query, browser and build results using synthetic data.
- Findings, implementation and files: PERFORMANCE_BASELINE.md and tests/redesign-performance.test.mjs. 26 baseline tests, build, HTTP, Chromium; 7,300 activities, 400 HRV days and 20,000 FIT samples.
- Validation commands and actual results: Run existing suites plus benchmark and EXPLAIN with `ATHLETE_PERF_QUERY_COUNTS=true` only on isolated instance.
- Commit, remaining work, blockers and next action: `45b2f34` harness followed by `90d576e` SQL counts. Bounds under AR-03.1.


## AR-04 — Architecture decisions

Status: COMPLETED

- Objective, scope and dependencies: Select boundaries compatible with Darkube and existing code; depends on AR-01/02.
- Acceptance criteria: Describe dependency direction, choices, trade-offs, migration/verification.
- Findings, implementation and files: ARCHITECTURE.md, ARCHITECTURE_DECISIONS.md, ADR 0001 and 0002. Feature-local authorized services; retain web/worker deployment and PostgreSQL.
- Validation commands and actual results: Compare ADRs to module imports and final diff; lint/typecheck and regression suite passed.
- Commit, remaining work, blockers and next action: `30a6352`; external contracts scheduled for next phase.


## AR-05 — Application services

Status: COMPLETED

- Objective, scope and dependencies: Extract high-value Garmin and workspace reads within current scope; depends on AR-04 and baseline.
- Acceptance criteria: No local HTTP hop, preserve V3 output and scoped data. Targeted sample/authorization tests.
- Findings, implementation and files: Activity/history/detail/training and wellness/fitness readers, shared briefing, body preview. Narrow projections and SQL type grouping.
- Validation commands and actual results: `npm run typecheck`, `node --test tests/redesign.test.mjs`, role HTTP suites and full browser benchmark passed.
- Commit, remaining work, blockers and next action: `63c4d63`, `f0ef7b5`; raw-bearing internal read DTOs need external projections.


## AR-06 — Authorization

Status: COMPLETED

- Objective, scope and dependencies: Review role enforcement, active sessions, grants, actions and cache; depends on AR-01 and AR-05.
- Acceptance criteria: Preserve permissions and owner-only FIT; verify revocation, unauthorized direct requests and account isolation.
- Findings, implementation and files: Garmin access exports a server-resolved scoped type, React reuses identities within a request, transaction rechecks unchanged. SECURITY_MODEL.md.
- Validation commands and actual results: Auth/Viewer/Garmin HTTP tests and PWA logout/cache/role switching passed.
- Commit, remaining work, blockers and next action: `63c4d63`, `30a6352`; token replay after cookie logout and global throttle kept as documented follow-up design concerns.


## AR-07 — Metric semantics

Status: COMPLETED

- Objective, scope and dependencies: Review metric IDs, units, missingness, precision and timezone; depends on AR-01/05.
- Acceptance criteria: Reuse existing registry and preserve provider/Tehran semantics and original precision.
- Findings, implementation and files: DATA_MODEL.md; typed FIT series, shared training grouping and reusable date/range helpers. Signed samples preserve finite negative values.
- Validation commands and actual results: Calendar and redesign unit checks, 20,000 FIT sample browser assertions, migration/data suite passed.
- Commit, remaining work, blockers and next action: `63c4d63`, `30a6352`; provider field/unit ambiguities documented rather than reinterpreted.


## AR-08 — PostgreSQL and data access

Status: COMPLETED

- Objective, scope and dependencies: Review Prisma schema, queries, storage and locks; requires AR-03 and AR-05.
- Acceptance criteria: Measure plans before new indexes; preserve schemas, samples and historical data.
- Findings, implementation and files: Existing type index covered GROUP BY; scoped selects, bounded briefing and SQL counts measured. No schema/index change.
- Validation commands and actual results: EXPLAIN ANALYZE BUFFERS, paginated FIT browser, Prisma clean and populated migration scenarios passed.
- Commit, remaining work, blockers and next action: `63c4d63`, `f0ef7b5`; assess real deep offsets and TOAST traffic under separately authorized monitoring.


## AR-09 — Worker and infrastructure

Status: COMPLETED

- Objective, scope and dependencies: Review Garmin worker, scheduler and image packaging; depends on AR-01.
- Acceptance criteria: Retain secured non-root runtime and existing worker; exercise retry, restart and operator workflows.
- Findings, implementation and files: Dockerfile and setup-validation.yml package Viewer provisioner and identity validator. Worker/fencing/retry logic retained.
- Validation commands and actual results: Worker DB and supervisor tests passed; CI image and scheduler start/restart/stop passed. Corrected CI verified both provisioners and the empty initial Viewer grant set.
- Commit, remaining work, blockers and next action: `d78a263`, `fc269aa`; hosted/resource testing under AR-09.1.


## AR-10 — Codebase cleanup

Status: COMPLETED

- Objective, scope and dependencies: Audit dead exports, docs, dependencies and ignore rules; requires AR-01.
- Acceptance criteria: Remove only verified unused code, keep historical evidence and strict settings.
- Findings, implementation and files: Removed Garmin navigation and deprecated exports; cleaned lint warnings. Key patterns excluded from Docker, PR template added, no dependency change.
- Validation commands and actual results: Reference and relative-import scans, npm audit, zero-warning lint, migration diff and git diff check passed.
- Commit, remaining work, blockers and next action: `f0ef7b5`, `30a6352`, `c1640f2`; keep low development advisory under review.


## AR-11 — Reliability and security

Status: COMPLETED

- Objective, scope and dependencies: Review failures, security and recovery; depends on AR-06/09.
- Acceptance criteria: Check stale/missing/error states and write reproducible backup/recovery steps.
- Findings, implementation and files: Security and backup docs, key exclusions, private public-shell distinction and Garmin terms uncertainty. Synthetic restore retained FIT hashes/links and original sample precision.
- Validation commands and actual results: Error retry, CSRF/credential flows, role HTTP, service worker checks, key pattern scan and two PostgreSQL logical restores passed.
- Commit, remaining work, blockers and next action: `30a6352`, `90d576e`, `c1640f2`; account terms under AR-11.1.


## AR-12 — Regression and performance validation

Status: COMPLETED

- Objective, scope and dependencies: Re-run regression suites and compare equivalent benchmark conditions; depends on AR-03/05–11.
- Acceptance criteria: 27 local tests, role HTTP/browser, accessibility, build and measured comparisons without unexplained material regression.
- Findings, implementation and files: VALIDATION_REPORT.md and PERFORMANCE_COMPARISON.md, scoped fixture and SQL counts. Preserved chart markers and pagination.
- Validation commands and actual results: Lint/typecheck/build, 27 unit/database/supervisor, six HTTP/browser suites; 256 responsive checks, 32 axe scans and PWA verification passed.
- Commit, remaining work, blockers and next action: Application tree `90d576e`; live/mobile validation AR-12.1. Initial CI assertion fixed in `fc269aa`.


## AR-13 — Documentation

Status: COMPLETED

- Objective, scope and dependencies: Describe current application in English with Persian owner instructions; depends on AR-02/04.
- Acceptance criteria: README covers features, commands/screenshots, setup, operations and roadmap. Consolidate agent rules and preserve histories.
- Findings, implementation and files: README, AGENTS, CHANGELOG, development/deploy/backup, scope, architecture, data/security, V3 synthetic screenshot links and historical archive.
- Validation commands and actual results: Ran documented package scripts where authorized, validated Compose syntax, checked relative paths and existing migrations.
- Commit, remaining work, blockers and next action: `30a6352`, `90d576e`, `c1640f2`; owner deployment commands remain marked.


## AR-14 — GitHub housekeeping

Status: COMPLETED

- Objective, scope and dependencies: Audit full issue backlog, branches, PRs and metadata; requires AR-00/staging evidence.
- Acceptance criteria: Comment then close verifiably completed/superseded only; preserve unresolved work.
- Findings, implementation and files: REPOSITORY_CLEANUP.md. 33 issues reviewed, 23 closed with evidence, 10 open. Enumerated reachable and unmerged branches; no branch deletion.
- Validation commands and actual results: Paginated REST, issue comment/write confirmations, Git branch ancestry, merged PR inventory.
- Commit, remaining work, blockers and next action: `ab16382`; blocked metadata under AR-14.1.


## AR-15 — MCP readiness

Status: COMPLETED

- Objective, scope and dependencies: Plan scope and contracts for future MCP; depends on AR-04/06/07/11.
- Acceptance criteria: No new endpoints, credentials or SDK. Document readiness, exclusions, owner-approved sequence.
- Findings, implementation and files: MCP_READINESS.md. Mapped readers and required contract/scope/privacy/terms work.
- Validation commands and actual results: Reviewed Garmin official public docs, source/tree and dependency diff.
- Commit, remaining work, blockers and next action: `30a6352`; applicable Personal API terms and platform validation remain follow-up.


## AR-16 — Delivery

Status: COMPLETED

- Objective, scope and dependencies: Assess branch, record validation and prepare review PR against staging; depends on all prior executable units.
- Acceptance criteria: Push recoverable work and inspect CI; document remaining gates.
- Findings, implementation and files: PR #53, delivery/performance/traceability reports and final workspace state.
- Validation commands and actual results: Git diff/check, migration/lockfile comparison, original requirement review, relative links, local check results, GitHub checks.
- Commit, remaining work, blockers and next action: `docs: record V4 delivery and remaining gates`; corrected CI `fc269aa` passed. Owner review of #53 and separate live acceptance.

## AR-03.1 — Local Docker measurement

Status: BLOCKED

- Scope/dependency: compare Docker footprint in the same local build environment, after AR-03 host baseline.
- Acceptance: both images build and report bytes under equivalent conditions.
- Finding and implementation: baseline Docker VFS build failed with `ENOSPC` on the task overlay. CI builds the final image and now logs image size, under different conditions. Evidence in PERFORMANCE_COMPARISON.md.
- Validation and commit: `docker build -t athlete-os:v4-base -` failed from staging archive; CI instrumentation in `fc269aa`.
- Remaining work, blocker and next action: run a paired image build on a Docker host with sufficient disk if size comparison is a release gate.

## AR-09.1 — Hosted worker and contention

Status: BLOCKED

- Scope/dependency: measure Darkube worker, network quotas and simultaneous web/resource use after AR-09.
- Acceptance: observe a reviewed deployment and use provider-authorized fixture or account to validate hosted behavior.
- Findings/files/validation: local and CI synthetic worker, scheduler and operator evidence is recorded in VALIDATION_REPORT.md. No live measurements.
- Commit and next action: `fc269aa`; owner can run the standard live checklist after separate deployment approval.

## AR-11.1 — Account-specific Garmin terms

Status: BLOCKED

- Scope/dependency: verify terms governing archival, role sharing and future external processing.
- Acceptance: obtain applicable key-issuance terms and resolve third-party rights before integration design is accepted.
- Findings/files/validation: public Garmin Personal API FAQ and support reviewed. Applicable account terms were unavailable. See MCP_READINESS.md.
- Commit and next action: `30a6352`; owner obtains the terms from the trusted Garmin key issuance flow.

## AR-12.1 — Physical devices and hosted acceptance

Status: BLOCKED

- Scope/dependency: physical iOS/Android installation and approved deployment/release validation.
- Acceptance: verify actual device install and authenticated private cache isolation plus separately authorized hosted smoke.
- Findings/files/validation: Chromium installability and cache tests passed. No device or hosted checks.
- Commit and next action: `90d576e`; perform separate device/hosted acceptance and record in #48, #50 and #35 as applicable.

## AR-14.1 — Repository description and rulesets

Status: BLOCKED

- Scope/dependency: low-risk description update and ruleset inspection through GitHub.
- Acceptance: observe updated repository description and current ruleset metadata.
- Findings/files/validation: `gh repo edit` returned HTTP 403 `Resource not accessible by integration`; rulesets GET returned an independent plan-related 403. Proposed wording in REPOSITORY_CLEANUP.md.
- Commit and next action: `ab16382`; owner may set the proposed description. No visibility or protection change.

## Deferred architecture work

Status: DEFERRED

- Scope/dependency: stable activity cursor, database-side original sample reads, session/throttle threat-model changes and future external capability contracts.
- Acceptance: approve behavior/contracts and measure benefit before changes.
- Findings/files/validation: current bounded views, preserved pagination and request policy passed local validation. Residual concerns in TECHNICAL_DEBT.md and MCP_READINESS.md.
- Commit and next action: `30a6352`; consider in a separately scoped maintenance or MCP phase after prerequisites are met.
