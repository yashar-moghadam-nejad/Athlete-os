# Remediation roadmap

Baseline `staging` at `33af05271e52a1564afc911accb93f57af496f0c`. Estimates are engineering days including validation. P0 contains verification and ownership actions justified by current risk. Any production configuration, migration, key rotation or rollout requires separate owner approval. Preserve existing sync, original files and cursors throughout.

## P0 — Immediate action

| Work | Owner and effort | Dependencies | Acceptance criteria |
|---|---|---|---|
| Verify ingress protections for login and probes, AOS-01/07 | Infrastructure, 0.5–1 day | Sanitized ingress settings and network policy | Record whether login and readiness are externally reachable, what rate/connection/header limits are effective, and whether forwarded headers are replaced. Confirm liveness and readiness remain distinct. Open an operator-approved change if exposure warrants it. |
| Triage session and worker containment, AOS-02/03 | Application and infrastructure, 0.5–1 day | Release ownership and approved evidence channel | Document the supported session reset/deactivation path, actual scheduler topology, key and secret scope, and escalation contacts. Retain the current worker and checkpoint state. |
| Confirm recovery ownership before any sync-sensitive change | Operator, 0.5 day | Backup evidence and owners | Record latest successful encrypted backup and restore evidence, RPO/RTO owner, and rollback prerequisites including cursor continuity and provider binding. |

## P1 — High-priority remediation

| Work | Effort | Dependencies | Acceptance criteria |
|---|---:|---|---|
| AOS-01, isolate login budgets [#54](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/54) | 2–4 | Trusted proxy decisions and login SLO | Unrelated synthetic accounts can sign in when one principal is throttled. Unknown identifiers remain indistinguishable and storage is bounded. Validate with proxy-aware tests and safe overload controls. |
| AOS-02, retire sessions server-side [#57](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/57) | 3–6 | Session model/schema decision and rollout compatibility | Both logout paths retire the relevant session ID. Absolute expiry cannot slide. Password reset and inactive status deny protected/session reads. Unrelated sessions follow agreed policy. Grants still revoke on next request. |
| AOS-03, isolate web/worker credentials [#55](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/55) | 3–5 | Darkube workload model, AOS-P01 DB grants, existing scheduler rollback plan | Web environment and identity cannot access provider key. Worker environment lacks web session secret. Only intended job runner has provider egress. Synthetic scheduler handoff and rollback retain cursor, leases, ownership, archive hashes and pending repairs. |
| AOS-05, set upstream ingestion limits [#59](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/59) | 3–5 | Approved payload envelopes and fixture corpus | Independent input and expanded/decode budgets. Rejected response has safe telemetry and durable retry/repair without losing history. Accepted original bytes and dedupe behavior are preserved. |
| AOS-07, harden readiness [#56](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/56) | 1–2 | Probe requirements and trusted ingress | Authorized probes see timely generic 200/503. External access follows chosen policy. Verify process liveness and DB outage independently. |

## P2 — Planned security improvements

| Work | Effort | Dependencies | Acceptance criteria |
|---|---:|---|---|
| AOS-04, bound analytics work [#58](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/58) | 4–7 | Agreed historical access and performance budgets | Large history uses aggregates or paging within memory, latency and query budgets. Role checks and sample precision remain intact. Performance regression suite covers realistic synthetic growth. |
| AOS-06, privacy-safe security events [#60](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/60) | 4–7 | Log sink, retention and incident ownership | Security-sensitive events contain outcome and attribution with appropriate protection. Redaction tests exclude secrets, location and health values. Alert drills can distinguish failed login spikes, grant changes and stopped sync. |
| AOS-08, patch transitive matcher [#62](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/62) | 0.5–1 | Compatible tooling graph | Full and production npm audits, lint/typecheck and build pass. Record the resolved version and check operator dependencies. |
| AOS-09, validate intent before persistence [#61](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/61) | 1–2 | Synthetic connection/settings fixtures | Invalid command is a no-op. Valid transitions preserve archived data, current cursors and fences. |
| AOS-P01, verify and reduce DB grants | 3–6 | Operator role inventory, schema/connection owner | Each runtime role has required grants only. Worker still supports locking and processing; migration and backup identities have documented scope. Verify distinct DBs and TLS. Coordinate with AOS-03. |
| AOS-P02, check browser state after logout | 2–4 | Physical iOS/Android, browser matrix and #48 | Audit history restore, open tabs, offline mode and same-device account switching with no stale sensitive view after the agreed transition policy. Document user-saved FIT handling. |
| AOS-D01, enforce browser policy | 2–4 | Ingress/control owner and deployment verification | Report-only CSP findings reviewed before enforcing. Anti-framing, referrer, HTTPS and least-permission headers are in place and PWA/auth/charts still function. |

## P3 — Long-term hardening

| Work | Effort | Dependencies | Acceptance criteria |
|---|---:|---|---|
| AOS-D02, pin and attest release inputs | 2–4 | CI owner, registry and deploy controls | SHA-pinned Actions, updated digests, lifecycle inventory, reconciled peer dependencies, SBOM, OS image results and provenance attached to immutable release artifact. Reviews gate deployment of the reviewed digest. |
| Privacy and recovery program | 2–5 | Owner retention and provider terms decisions, backup/operator support | Approve retention and deletion by data category, reconcile backup/export behavior, and document a tested synthetic restore covering grants, original FIT hashes, cursors and jobs. |
| AOS-D03, tenancy and future integration design | 3–6 design days | Product scope, Garmin terms, external client review and owner consent | Versioned read-only capability contract, explicit data and athlete scope, revocation, short token lifetime, bounded queries, minimized output and audit. Keep raw source files and admin controls web/operator-only. Approve separately before implementation. |

Future remediation PRs should reference the relevant tracking issue and include independent regression checks. Planned controls stay open until the owners verify their acceptance criteria.
