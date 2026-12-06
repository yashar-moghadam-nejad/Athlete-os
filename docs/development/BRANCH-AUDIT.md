# Branch audit

Snapshot taken before governance changes on 2026-12-06. Compared each advertised head and commit history against staging. The PR ledger contains 22 merged PRs, all targeting staging. Deletion candidates require exact ancestry from staging and confirmation that no open PR uses their head or base. A merged PR or equivalent patch alone does not establish that later commits on its branch are integrated.

| Branch | Final snapshot SHA | Commits outside staging | Finding |
|---|---|---:|---|
| `audit/comprehensive-security-review` | `6909347ef0908bff92a8cb1aed6f7d28ba162261` | 0 | Deleted. PR #63, with the exact tip reachable from staging |
| `chore/dependency-security-audit` | `f3efecbd1b416e0d948c6f2e419c4d055a7e46a9` | 0 | Deleted. PR #29, with the exact tip reachable from staging |
| `docs/athlete-os-v3-approved-design` | `e2e4cf3285f52f870d37812f17fc1dfebf234154` | 1 | Retain original approved prototype and screenshots, referenced by #48 and #50 |
| `feature/athlete-os-v3` | `3a87cb949c098cca3e14cd25ba5018a9941b54f8` | 0 | Deleted. PR #51, with the exact tip reachable from staging |
| `feature/athlete-os-v4-foundation` | `c5741aa0a964f229594ee0a9bd97605530e0cfd7` | 0 | Deleted. PR #53, with the exact tip reachable from staging |
| `feature/body-analysis` | `646cb30cd80d115ee9095be515e845d4bf69577c` | 0 | Deleted. PR #26, with the exact tip reachable from staging |
| `feature/cloud-setup` | `c3771c87849668de188563a43e94fc2b8454852b` | 0 | Deleted. PR #21, with the exact tip reachable from staging |
| `feature/garmin-container-scheduler` | `9e86fdbf40355e2905b12dcb9df9fbc154eab464` | 0 | Deleted. PR #38, with the exact tip reachable from staging |
| `feature/garmin-integration` | `9d5d8780983e7956c75f1ac39d37a052fc765e30` | 0 | Deleted. PR #36, with the exact tip reachable from staging |
| `feature/issue-2-ui-shell` | `c0d97a184ebcb2c63eeb5064a330c17551a4c5ce` | 0 | Deleted. PR #22, with the exact tip reachable from staging |
| `feature/issue-3-db-auth` | `b45d4f5605edae938f56782070150ab33a14d159` | 0 | Deleted. PR #23, with the exact tip reachable from staging |
| `feature/issue-4-access-control` | `e4d27cddee649a8a025f7f9f6a582aad89c332da` | 5 | Retain five unique access-control commits. #25 superseded much of the approach. Patch comparison did not prove equivalence |
| `feature/mvp-completion` | `e7aea87282e00a76570f729d77c976675d4a2b88` | 0 | Deleted. PR #25, with the exact tip reachable from staging |
| `feature/remove-training-title` | `6a3717c28ac0646e822d024e8a545814f7ad4759` | 0 | Deleted. PR #27, with the exact tip reachable from staging |
| `feature/remove-weekly-training` | `3dc0070f3f019a929b8fbb83beb8cf13c0b8aad2` | 0 | Deleted. PR #34, with the exact tip reachable from staging |
| `feature/setup` | `9237d0bd4f806a59e6a292c5fbe07d5192df7c24` | 0 | Deleted. Integrated setup ancestor of PR #21, with the exact tip reachable from staging |
| `feature/sport-specific-activity` | `08d8de8b8bd305c636bdc79c86fa413b9af34b51` | 0 | Deleted. PR #32, with the exact tip reachable from staging |
| `feature/staging-db-operator` | `c10282394f50803c4eebffa7fe65ad4e88c4fb8c` | 0 | Deleted. PR #24, with the exact tip reachable from staging |
| `feature/training-detail-modal` | `73844aa0928626b23c284049ef9842b7606b7313` | 0 | Deleted. PR #31, with the exact tip reachable from staging |
| `feature/ui-ux-redesign-v2` | `7a67609df5d9d32b435ea5cf012983cce8ab5848` | 0 | Deleted. PR #39, with the exact tip reachable from staging |
| `feature/workout-builder` | `3ebf6dc595d908499ca05c4ea3d5257768de7546` | 0 | Deleted. PR #33, with the exact tip reachable from staging |
| `fix/darkube-build-workers` | `a85c4af43c679d8eca73566095d033960b392ffb` | 0 | Deleted. PR #28, with the exact tip reachable from staging |
| `fix/dependency-security` | `88acdb38813d9bdc72ec01a9f53ba9aee8362d88` | 0 | Deleted. PR #30, with the exact tip reachable from staging |
| `fix/garmin-historical-sync` | `00b122d19c8863c813da0f7cb139fc1482f5d665` | 0 | Deleted. PR #37, with the exact tip reachable from staging |
| `fix/security-remediation` | `202276e24b4847d9cb0bb3b87ba51b054af29e67` | 0 | Deleted. PR #64, with the exact tip reachable from staging |
| `main` | `bccf3e0942ce41fc13942ea1829ef06801af38ba` | 1 | Retain permanent release branch |
| `staging` | `9219c897bdcd61be949987a38ef6c01e594f13d8` | 0 | Retain permanent integration branch |

## Cleanup result

Deleted 23 merged or integrated heads in one atomic Git push. Each deletion matched the audited remote SHA in the push's preflight hook, was reachable from the fetched staging head, and had no open PR using it as a base or head. Afterward, the remote branch list confirmed their removal. Old commits remain reachable through staging. The open Garmin integration issue's reference was pinned to the original commit before branch cleanup.

The two original unmerged working branches remain for their unique contents. The design branch holds the owner-approved originals. The access-control branch carries a superseded implementation with unverified equivalence and should be retained for owner disposition. Governance and reconciliation have separate active branches based on staging.
