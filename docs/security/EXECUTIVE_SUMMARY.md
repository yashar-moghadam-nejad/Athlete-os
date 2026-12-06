# Executive security summary

**Athlete OS · staging revision `33af052` · 2026-12-06**

The current single-athlete workspace has a sound server-side permission model for Athlete, Coach and Viewer. Synthetic testing confirmed that Viewer accounts could read only granted data, could not change athlete records, and lost access on subsequent requests after revocation. Original FIT downloads remained owner-only. The main risks are operational. A shared login limit can prevent all users from signing in, logout does not immediately retire an independently exposed session, and the documented co-located deployment gives the web process access to the Garmin worker key.

| Confirmed severity | Critical | High | Medium | Low | Informational |
|---|---:|---:|---:|---:|---:|
| Findings | 0 | 0 | 6 | 3 | 0 |

No Critical or High finding was confirmed by this repository review. Two deployment-dependent concerns and three hardening recommendations are tracked separately in the [findings register](SECURITY_FINDINGS.md).

## Priority risks and business impact

- **Sign-in continuity.** The current admission limit is shared by every account. Repeated login traffic can prevent the athlete and authorized users from signing in. The immediate step is to verify the ingress rate controls and readiness reachability, then scope login limits so legitimate accounts remain usable. [#54](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/54), [#56](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/56)
- **Health and location confidentiality.** A previously exposed session remains valid after ordinary logout until expiration or another invalidation event. The co-located staging design also gives the web process the injected Garmin key. Session retirement and separate web/worker credentials reduce the impact of independently compromised credentials. [#57](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/57), [#55](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/55)
- **Garmin history and service reliability.** Long analytics requests and unexpectedly large provider responses can consume shared resources. Set measured budgets while preserving the original files, full-resolution history, checkpoints and retries. [#58](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/58), [#59](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/59)
- **Incident investigation.** Current logs and state provide only partial evidence of identity, permissions and sensitive access changes. An attributable, privacy-safe event trail would help detect suspicious activity and establish what happened. [#60](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/60)

## Management decisions

1. Assign an application owner and an infrastructure owner to the roadmap. Confirm who can provide private, sanitized Darkube, PostgreSQL and backup evidence.
2. Agree on session lifetime, revocation behavior and shared-device privacy expectations. Confirm whether any supported workflows need concurrent sessions.
3. Approve an architecture and maintenance window for eventual credential isolation, with a staged transition and rollback criteria that protect Garmin sync and historical continuity.
4. Set retention and deletion requirements for health records, account data, raw payloads, FIT exports, backups and security logs. Confirm Garmin key terms and scope for any future external integration before approving access.
5. Approve recovery time and recovery point targets and assign ownership for restore drills.

## Remaining uncertainties

The repository establishes design and defaults. Effective Darkube ingress, security headers, deployment identities, PostgreSQL grants, environment separation, encryption, backup recovery and alerting remain owner-verification items. Chromium confirmed offline/cache behavior and account switching locally. Physical-device and browser history behavior still need verification. The production app build passed. Full container-image validation was limited by the isolated build environment. The audit used no production data, live Garmin account or deployed target. [Validation details](SECURITY_AUDIT_REPORT.md#validation), [Prioritized roadmap](REMEDIATION_ROADMAP.md)
