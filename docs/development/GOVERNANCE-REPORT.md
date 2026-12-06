# Repository governance audit

Audit date 2026-12-06. Baseline `staging` was `9219c897bdcd61be949987a38ef6c01e594f13d8` and `main` was `bccf3e0942ce41fc13942ea1829ef06801af38ba`.

## Execution checklist

- [x] Inventory branches and histories, GitHub issues and PRs, labels, milestones, tags, releases, Actions, permissions, repository layout and deployment references.
- [x] Review instructions, product scope, documentation and existing validation.
- [x] Classify every original branch, preserve unique work and remove verified integrated heads.
- [x] Classify every issue and record evidence for closures.
- [x] Standardize documentation and templates, prepare workflow changes and run synthetic validation.
- [x] Attempt supported repository administration and Projects operations, and document owner alternatives.
- [x] Open the separate reconciliation PR and create a draft release candidate.
- [x] Prepare and verify the governance review branch against staging.
- [ ] Owner reviews both PRs and authorizes applicable merges.
- [ ] Owner selects the formal release baseline and authorizes hosted verification and promotion.

## Before and after

| Item | Audit snapshot | After governance delivery |
|---|---|---|
| Branches | 27, including `main` and `staging` | 6. Deleted 23 integrated heads and added the governance and reconciliation branches. |
| Issues | 19 open, 23 closed | 15 open, 28 closed. One governance tracking issue opened. |
| PRs | 0 open, 22 merged | 2 open against staging, with the original 22 merges retained. |
| Labels and milestones | 10 labels, no milestones | 30 labels. Added taxonomy to all 43 issues and retained original labels. |
| Tags and releases | No tags or releases | One draft release candidate, zero Git tags and zero published releases. |
| Settings | Private, default branch `main`, no reported protection for either permanent branch | Administrative configuration blocked. [Owner steps](GITHUB-ADMIN.md) |
| Project | No Project returned by the integration | Creation blocked by the integration. [Owner steps](GITHUB-ADMIN.md#athlete-os--product-development) |

[Branch audit with final SHAs and deletion evidence](BRANCH-AUDIT.md) · [Tracking issue #65](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/65)

## Issue closures

| Issue | Disposition and supporting evidence |
|---|---|
| #15 | Superseded by the approved Today and Competitions flow in #41, #44 and PR #51. Current MVP HTTP regression passed the primary race completion and fallback flow. The approved empty state routes to Competitions. |
| #57 | Completed implementation in PR #64. Fresh migrations and auth, database, Viewer and PWA checks passed for retirement, lifetime and isolation. Hosted migration and reauthentication evidence remain tracked in #55. |
| #58 | Completed in PR #64. Bounded history unit checks and the Chromium performance suite passed with 400 days of HRV, 7,300 activities and 20,000 FIT samples. Hosted timings and capacity remain operator checks. |
| #61 | Completed in PR #64. The Garmin HTTP and DB regression checks passed for invalid input, unchanged synthetic connection/job state and valid owner controls. Live Garmin acceptance stays in #35. |
| #62 | Completed in PR #64. The affected lockfile entry is `11.0.10`. Full and production audits returned zero findings, and lint, production build and the remediation PR CI passed. Hosted operator isolation stays in #55. |

Closure comments on each issue record the evidence. Historical issues and original labels were retained. No duplicate issue had enough overlapping acceptance criteria to close as a duplicate.

## Remaining backlog

| Issue | Priority | Outstanding acceptance |
|---|---|---|
| #54 | High | Account and source budgets pass using synthetic fixtures. Confirm hosted ingress normalization and capacity before considering the full control verified. |
| #55 | High | Verify separate Darkube workloads, role grants, secret scopes, worker egress, session migration and a single scheduler handoff. |
| #56 | High | Local readiness and liveness behavior passed in prior CI. Confirm agreed private probe reachability and degraded response through hosted ingress. |
| #60 | High | DB event coverage exists. Confirm operator attribution, ACLs, retention, alert delivery and redaction in the hosted setup. |
| #35 | High | Garmin code and regressions are integrated. Owner/operator must confirm terms, access, history and live acceptance on the approved environment. |
| #65 | High | Owner review of governance and applicable GitHub setup and release decisions. |
| #59 | Medium | Synthetic provider, byte-budget and cursor regressions passed. Actual provider payload size expectations remain open with #35. |
| #1 | Medium | Foundation, reproducible build and local DB connection are verified. Initial hosted setup acceptance remains separate. |
| #11 | Medium | Both allowed roles can create races and use both calendars. Full delete, stale update and field validation acceptance still needs evidence. |
| #13 | Medium | Synthetic concurrent primary selection and completion invalidation passed. Verify clearing a goal and moving it to a past date against the written criteria. |
| #14 | Medium | Registration and result persistence are implemented. Verify the full status matrix, prior scheduled races and result reload behavior. |
| #19 | Medium | Current tests cover password rotation, coach profile and revocation. Verify full settings/account recovery acceptance for supported roles on the approved deployment. |
| #48 | Medium | Chromium PWA/cache/privacy suite passed. Verify physical iOS and Android installation. |
| #50 | Medium | V3 functional evidence and approved originals are preserved. The parent stays open for #48 device acceptance. |
| #52 | Medium | V4 PR #53 merged and local architecture/performance evidence exists. Finish repository housekeeping and record final owner acceptance after #65. |

[Original V4 issue audit](../archive/architecture-v4/REPOSITORY_CLEANUP.md) · [Security remediation evidence](../security/REMEDIATION_REPORT.md) · [Infrastructure verification](../security/INFRASTRUCTURE_VERIFICATION.md)

## Documentation and CI

Current guides have topic directories and one [documentation index](../README.md). Archived V2, V3 and V4 evidence and screenshots remain available, including the immutable V3 originals. Contribution and security policies, agent workflow, Unreleased changelog, four issue forms and the PR template reflect the proposed governance. Application, database schema, migration history, Dockerfile, Compose file, operator scripts and package metadata are identical to the staging baseline.

The existing validation and audit jobs now run for PRs to both permanent branches and pushes to staging. Validation still builds the web, worker and operator images and uses disposable PostgreSQL. It now runs the existing Chromium and axe suite during the existing web smoke test using the runner’s Chrome, isolated tool dependencies and no production credentials. The initial workflow run showed the pinned Playwright browser installer does not support the runner’s Ubuntu 26.04 image. Timed performance and failure-recovery checks were executed locally. CI runs only validation.

## Validation evidence

| Check | Result |
|---|---|
| Node.js 24 and `npm ci` | Passed. Existing ESLint peer-dependency and install-script coverage warnings were reported. |
| `npm run db:generate`, `npm run lint`, `npm run typecheck`, `npm run build` | All passed. Build ran with the repository's constrained-builder thread settings. |
| Clean and repeated Prisma migration, runtime role grants, `npm run check:db` | All passed on disposable PostgreSQL 16. The repeated migration had no pending work. |
| `node --test tests/{calendar,redesign,sharing-migration,viewer-migration,security-migration,auth-db,garmin,garmin-db,garmin-container}.test.mjs` | 31 passed, 0 failed, 0 skipped. Included populated migration regressions and restricted worker role checks. |
| `tests/{auth-http,mvp-http,garmin-http,viewer-http,redesign-error-http,redesign-performance}.test.mjs` | All six passed against synthetic fixtures. Chromium checked eight widths, 96 V3 screen/viewport combinations and 12 mobile axe scans. Service-worker update, offline recovery, logout and account switching passed. |
| Full and production `npm audit --package-lock-only --audit-level=high` | Both passed with zero advisories. |
| Documentation, workflow and template checks | Checked 258 relative references in 63 Markdown/HTML files, parsed both workflow YAML files and four issue forms, checked workflow shell syntax and verified all moved screenshots byte-for-byte. The staged diff passed Git whitespace checks. |
| Local Docker | Stock build failed because the managed build container did not trust the session certificate. Retried with a temporary Dockerfile and a BuildKit CA secret. The Cloud filesystem filled during dependency extraction. Tracked Docker files were untouched. |
| Hosted Docker, scheduler, and operator evidence | Existing setup-validation job passed on [reconciliation PR #66](https://github.com/yashar-moghadam-nejad/Athlete-os/pull/66/checks). See the governance PR Checks tab for results with the revised workflow and browser steps. |

Tests exercised the unchanged staging application from the governance checkout. Local Docker and synthetic CI results do not establish hosted acceptance.

## Reconciliation and release

The branches diverged by 241 staging-only commits and one main-only commit. The main-only commit changes the original README description. [Reconciliation PR #66](https://github.com/yashar-moghadam-nejad/Athlete-os/pull/66) has both audited branch heads as ancestors and only adds the equivalent Persian introduction to the current staging README. It awaits owner review and merge-commit approval. The governance branch and reconciliation branch both target staging. Review their combined tree before promotion.

The private package metadata remains `0.1.0`. The [draft GitHub release](https://github.com/yashar-moghadam-nejad/Athlete-os/releases) proposes `v4.0.0` and provisionally points to the audited staging commit. The [candidate notes](../releases/V4-CANDIDATE.md) explain the historical V4 milestone and version decision. Approve the version, synchronize package and changelog metadata, select the reviewed target, and verify CI and deployment before tagging or publishing. No merges, tags or deployments were performed.

## Owner actions and risks

- Review both PRs and the live checks. Merge the reconciliation with a merge commit and verify branch ancestry before opening or merging the release promotion.
- Configure branch, Actions and security settings and the private Product Development Project with the [owner steps](GITHUB-ADMIN.md).
- Resolve hosted security and Garmin acceptance, physical PWA installation, and any release-blocking issues using approved operator access. The draft candidate does not grant authorization to publish or deploy.
- Retain the approved V3 design branch and keep the unique access-control branch until its owner confirms disposition.
