# Athlete OS development instructions

- Start with [current scope](docs/product/CURRENT_SCOPE.md), [architecture](docs/architecture/ARCHITECTURE.md) and [security model](docs/security/SECURITY_MODEL.md). Preserve the approved V3 Persian RTL mobile-first workspace. Historical documents are design evidence. The December 2 override retired the planner and Workout Builder. Public registration, nutrition, billing, AI and new wearables require separate product approval.
- Keep the modular monolith and its existing scripts and Darkube compatibility. Follow strict TypeScript. Reuse feature services, typed contracts, validation schemas and metric definitions. Keep localized rendering separate from domain calculations. Route handlers and actions call local services without an HTTP round trip.
- Authenticate each protected operation and derive the athlete from current server-side role, assignment and grant. Deny by default. Keep mutation membership and session checks under the existing athlete transaction lock, and retain version checks where used. Preserve one valid primary race and enforce race status rules. Viewer may change their own password and sign out. Athlete alone controls permissions and Garmin administration. Preserve owner-only raw, GPS and FIT access.
- Keep secrets, live records, sensitive screenshots and dumps out of Git, logs and fixtures. Keep protected HTML/API responses out of PWA caches. Use isolated synthetic data for smoke, load and migrations. An authorized deployment and live migration are separate operator actions.
- Preserve historical migrations. Prefer additive changes with clean and populated migration checks and recovery documentation. Keep original Garmin archives, FIT bytes, full-resolution samples and precision. Preserve leases, fencing, quotas, retry/backfill and provider ownership validation. Use the official Garmin Personal API.
- Preserve missing vs zero, source units and recorded precision. Use the existing metric registry. Group by Gregorian date-only values with Persian presentation, Asia/Tehran boundaries and Saturday–Friday weeks. Preserve provider local dates and UTC instants separately. See [data contracts](docs/architecture/DATA_MODEL.md).
- Design externally useful features as reusable, authorized application services with minimal outputs. Once the separate MCP phase ships a capability registration contract, register future eligible capabilities explicitly with versioned typed contracts, scopes and sensitivity. No capability should expose a database table or raw data by default. [MCP readiness](docs/integrations/MCP_READINESS.md)

## Required workflow

1. Read these instructions and the [documentation index](docs/README.md).
2. Review the tracking issue, its acceptance criteria and applicable design or security constraints.
3. Fetch the latest `staging` and create a focused working branch.
4. Use `{type}/{issue-number}-{description}` with `feature`, `fix`, `chore`, `security`, `docs`, `refactor` or `hotfix` as the branch type.
5. Implement only the approved scope.
6. Run relevant lint, type, unit, database, HTTP/browser and build checks using disposable resources and synthetic fixtures.
7. Update affected documentation and the Unreleased changelog when applicable.
8. Use Conventional Commits. The allowed types are `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `ci`, `build` and `revert`. Use a meaningful scope when applicable. [Commit conventions](CONTRIBUTING.md#commit-messages)
9. Open a PR targeting `staging` with commands, actual results and remaining gaps.
10. Obtain owner approval before merging. Keep `main` for approved releases and preserve ancestry for reconciliation and release merges.
11. Close completed issues with evidence and safely remove merged working branches. Track outstanding operator or device verification explicitly. Use a standalone `Close on staging: #<issue-number>` line in the PR body for each fully verified issue to close after merge; use `Related: #<issue-number>` for work that still needs acceptance. Do not opt in an incomplete issue. GitHub deletes merged head branches automatically; never use `main` or `staging` as a disposable PR head.
12. Verify deployment when applicable after authorization. [Release gates](docs/releases/README.md)

Prohibited actions include unapproved architectural rewrites, unrelated features, destructive database operations, exposure of credentials or private athlete data, unauthorized production access, modification of real Garmin sync state, force-pushes to shared branches and claims of passing checks without execution evidence.

## V6 Integration API coverage

Each PR introducing or changing athlete-domain data (relational, registered JSON, FIT/sample or calculated metrics) must update the inventory/dictionary, approved projection, units and null semantics, privacy/scope, discovery/OpenAPI, tests and justified exclusions. Infrastructure and arbitrary provider JSON remain denied. See [V6 audit checkpoint](docs/integrations/v6/AUDIT.md). Do not bypass the incomplete V6 release gate or widen existing live grants. Record coverage validation evidence and unresolved gaps in the PR.
