# V4 candidate release notes

**Proposed version:** `v4.0.0`, subject to owner approval and hosted acceptance. Git history contains V3 delivery (#51), the later V4 architecture foundation (#53), and post-V4 remediation (#64). The V4 records explicitly use V4 as the maintenance milestone. The package and root lockfile metadata still report `0.1.0` and there was no prior release tag to establish a formal major-version sequence. `v4.0.0` aligns with the owner-facing milestone if approved. If the owner chooses a different SemVer baseline, update the draft, package metadata and changelog together before tagging.

## Features and fixes

- Persian RTL mobile-first Today, Activities, Health, Progress and More workspace with Viewer grants, username/email login and installable PWA.
- Garmin activity and health history, scoped analytics, recorded FIT details and competition tracking.
- Improved long-history query and formatting costs, recoverable Garmin response parsing and explicit provider processing limits.
- Isolated login budgets, revocable sessions and optional trusted readiness. Scoped runtime identities, privacy-safe event records and safer dependency and Garmin-command handling.

## Technical and database changes

Next.js application services remain a modular monolith. Build the web, worker and operator images from the same commit. Apply all pending Prisma migrations with the operator image. Preview them on a disposable restore. Migrations `202612060001_auth_sessions` and `202612060002_security_events` are additive. Existing users sign in again after activation. Review scoped runtime grants and confirm the worker uses a direct or session-mode database connection.

## Deployment and rollback

Follow the [Darkube deployment runbook](../operations/DEPLOYMENT.md), [verification checklist](../security/INFRASTRUCTURE_VERIFICATION.md) and [backup guide](../operations/BACKUP-RECOVERY.md). Record the prior image digests, recoverable backup, worker lease and cursor state in the restricted operator record. Confirm one scheduler owns processing. On rollback select the previous reviewed image, retain additive migrations and persistent sync state, and rotate the Auth.js secret if restoring the earlier JWT-only implementation. Confirm restricted liveness and readiness behavior and expected authentication and scheduler outcomes.

## Known limitations and release gates

Physical device installation, hosted runtime roles, private ingress and readiness, log retention and alert delivery, backup recovery and real Garmin acceptance have outstanding evidence. The owner reviews the remaining issue backlog and applicable release gates. References include the [V4 delivery report](../archive/architecture-v4/DELIVERY_REPORT.md) and [remediation results](../security/REMEDIATION_REPORT.md).
