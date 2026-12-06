# Requirements traceability

| Requirement | Evidence and residual work |
|---|---|
| AR-00 initialize, verify base/V3, track and push | [Checkpoints](CHECKPOINTS.md#ar-00--initialization), [#52](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/52), [merged #51](https://github.com/yashar-moghadam-nejad/Athlete-os/pull/51). |
| AR-01–02 audit and reconcile | [Audit](AUDIT_REPORT.md), [debt priorities](TECHNICAL_DEBT.md), [authoritative scope](../../product/CURRENT_SCOPE.md), [historical material](../README.md). |
| AR-03 benchmark | [Baseline and growth model](PERFORMANCE_BASELINE.md) and [fixture](../../../tests/redesign-performance.test.mjs). No live infrastructure or baseline Docker image figures. |
| AR-04–05 architecture and authorized service reads | [Architecture](../../architecture/ARCHITECTURE.md), [ADRs](ARCHITECTURE_DECISIONS.md), [Garmin history, detail and volume](../../../src/features/garmin/activity-read.ts), [wellness/fitness](../../../src/features/garmin/wellness-read.ts), [briefing](../../../src/features/workspace/briefing.ts). |
| AR-06–07 auth, metric and date semantics | [Role policy](../../security/SECURITY_MODEL.md), [data model](../../architecture/DATA_MODEL.md), [metric registry](../../../src/features/garmin/metrics.ts), [validation](VALIDATION_REPORT.md). |
| AR-08 PostgreSQL | [Plan](PERFORMANCE_BASELINE.md#synthetic-index-evidence), [query counts](PERFORMANCE_COMPARISON.md), [ADR 0002](../../adr/0002-postgres-and-garmin-worker.md). No migration needed. |
| AR-09 worker/runtime | [Worker validation](VALIDATION_REPORT.md), [Garmin operations](../../integrations/GARMIN-OPERATIONS.md), [CI](https://github.com/yashar-moghadam-nejad/Athlete-os/pull/53/checks). Live credentials and profiling remain owner-controlled. |
| AR-10 cleanup | [Repository cleanup](REPOSITORY_CLEANUP.md#repository-files). |
| AR-11 reliability, security, backups | [Security](../../security/SECURITY_MODEL.md), [restore](../../operations/BACKUP-RECOVERY.md), [validation](VALIDATION_REPORT.md). Personal API account terms and exact external-use rights remain pending. |
| AR-12 regressions and comparisons | [Validation](VALIDATION_REPORT.md), [performance](PERFORMANCE_COMPARISON.md). Physical mobile installation and hosted validation unavailable. |
| AR-13 docs | [README](../../../README.md), [AGENTS.md](../../../AGENTS.md), current guides, archive index. |
| AR-14 GitHub | [Issue, branch, PR and metadata actions](REPOSITORY_CLEANUP.md). Description write and ruleset read denied by GitHub. |
| AR-15 future integrations | [Readiness and prerequisites](../../integrations/MCP_READINESS.md). No integration surface implemented. |
| AR-16 delivery | [Delivery](DELIVERY_REPORT.md), [PR #53](https://github.com/yashar-moghadam-nejad/Athlete-os/pull/53), [current state](CURRENT_STATE.md). |
