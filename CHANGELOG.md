# Changelog

## Unreleased

### Added

- V6 preview: eight sleep quality component enums with exact observed code allowlist, unknown-to-null projection and privacy-safe drift warning. Provider live scopes remain denied.

- V5 read-only analytical integration API, five explicitly registered datasets, synthetic mode, owner-only expiring and revocable hashed credentials, and Persian integration settings.

- Authorized Garmin read services, bounded dashboard body and race queries, and request-local identity reuse.
- Viewer provisioning and account recovery in the dedicated operator image.
- Restored manual Prisma migrations and account administration in the single-Darkube image under a root-only directory; no automatic migration on startup.

### Changed

- The staging image supervises web and Garmin processes under separate UIDs and allowlisted environments in one Darkube application.

- Narrower analytics projections, SQL type grouping and reduced chart and sample timestamp formatting.
- Web, Garmin worker and operator workloads use dedicated images and scoped runtime grants.
- Added repository contribution and security policies, structured issue intake, current documentation index and CI browser/accessibility coverage.

### Security

- Per-account sign-in budgets and server-side session retirement with an absolute lifetime.
- Bounded analytics and Garmin payload processing, private readiness probes and privacy-safe event recording.
- Updated the affected development dependency and validated Garmin settings commands before state changes.

See the [formal baseline proposal](docs/releases/V4-CANDIDATE.md), [V4 checkpoints](docs/archive/architecture-v4/CHECKPOINTS.md) and [security remediation evidence](docs/security/REMEDIATION_REPORT.md).

## V3 delivery record

Persian RTL workspace, Viewer grants, username/email sign-in and installable PWA. [Merged PR #51](https://github.com/yashar-moghadam-nejad/Athlete-os/pull/51)
