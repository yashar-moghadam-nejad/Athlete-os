# Security findings

Baseline `33af05271e52a1564afc911accb93f57af496f0c` on `staging`. Line numbers refer to that revision. This register is for the private repository. Effort estimates are engineering days including tests, excluding operator change windows. Confidence measures evidence quality. Verification distinguishes source, package registry and isolated runtime results.

## Severity and disposition

| Disposition | Critical | High | Medium | Low | Informational |
|---|---:|---:|---:|---:|---:|
| Confirmed | 0 | 0 | 6 | 3 | 0 |
| Potential | 0 | 0 | 2 | 0 | 0 |
| Defense in depth | 0 | 0 | 0 | 2 | 1 |

Critical and High denote credible broad compromise or severe harm at reachable trust boundaries. Medium denotes material confidentiality, integrity or availability impact with limiting preconditions or scope. Low denotes narrower impact or a limited exposure; Informational denotes design guidance. This uses CVSS concepts for reachability, privileges, complexity and impact. Application ratings are qualitative where deployment conditions or measurable impact remain unknown. The npm advisory retains its published base score. Framework references are mappings for triage, with no compliance assessment.

## Confirmed findings

### AOS-01 — Shared login throttle permits service-wide lockout

**Medium · Authentication availability · High confidence · Source-confirmed · 2–4 days.** CWE-307, CWE-400, OWASP A07, API4.

- **Evidence and root cause.** `src/auth.ts:17–29` calls `consumeAttempt("global-login", 25)` after input parsing and before identity verification. `src/lib/password.ts:17–30` atomically updates the same five-minute fixed-window row for every accepted-shaped attempt. Successful attempts and attempts for unknown identifiers share the same admission budget. `docs/security/SECURITY_MODEL.md:12–16` documents the global tradeoff.
- **Impact.** An unauthenticated party with access to the login surface can consume the allowance and deny legitimate Athlete, Coach and Viewer sign-ins for the current window. Continued pressure can restrict availability across windows. Existing valid sessions and the worker can continue. Live ingress limits may reduce exposure.
- **Remediation.** Layer trusted-ingress rate controls with bounded per-principal and per-source controls and an application-wide overload budget. Define safe account recovery under pressure. Keep uniform account responses and bound limiter storage. Alert on abnormal denial rates. Verify normal sign-in and password rotation for all roles behind the real proxy configuration.

### AOS-02 — Logout clears the cookie without retiring the server-side session

**Medium · Session lifecycle · High confidence · Source and locked framework behavior confirmed, ordinary local logout checked · 3–6 days.** CWE-613, OWASP A07, API2, ASVS session management.

- **Evidence and root cause.** `src/auth.ts:12–16,33–43` configures an eight-hour JWT and tracks an account-level `sessionVersion`. `src/app/logout/actions.ts:1–3` delegates to Auth.js with no session invalidation write. In locked `@auth/core` 0.41.3, `lib/actions/signout.js:9–29` clears the cookie for JWTs and `lib/actions/session.js:23–51` refreshes valid JWTs on its session endpoint. `src/lib/session.ts:7–21` applies active/version checks at protected application boundaries. The Auth.js session response itself uses token claims and can continue returning session identity metadata after the app would deny a protected request. `src/app/change-password/actions.ts:19–24` and `scripts/reset-password.mjs:5–12` increment the version as expected.
- **Impact.** If a still-valid session token was exposed independently, normal logout does not end its usefulness at the protected boundary. The original account role and current grants bound exposure. A session read can extend validity, so eight hours is not a guaranteed absolute lifetime from first login. Password reset and inactive status mitigate protected-route access, while grant revocation limits shared data. No token exposure was observed.
- **Remediation.** Maintain per-session revocation or use an opaque server-side session with idle and absolute expiry. Make both web logout paths and the Auth.js session endpoint honor the same current validity checks. Preserve account-wide version invalidation for reset/rotation and next-request grant revocation. Test multiple independent sessions, expiration and forced resets.

### AOS-03 — Staging web process inherits worker-only credentials

**Medium · Runtime secret isolation · High confidence · Source-confirmed for documented co-located mode · 3–5 days.** CWE-250, OWASP A05, ASVS configuration.

- **Evidence and root cause.** `Dockerfile:23,27–41` builds the web and operator tools into the same staging image and launches a common supervisor. `scripts/container-start.mjs:44–47,63–74,83–91` spawns both Node children using the default inherited environment. `scripts/garmin-sync.mjs:17–18,44–50,121–127` consumes the DB URL and Garmin key. `docs/operations/DEPLOYMENT.md:5–12` and `docs/integrations/GARMIN-OPERATIONS.md:5–10,28–37` describe runtime injection and the co-located scheduler. Both processes run under the same image user by default.
- **Impact.** A web-process compromise in this topology also exposes the injected Garmin Personal API key. The worker inherits web-only configuration, including the Auth.js secret when injected. Impact depends on independently obtaining process access and on the deployed topology. No runtime credential exposure was observed.
- **Remediation.** Plan separate web, worker and operator workloads with separate identities, role-scoped DB access, environment-scoped credentials and worker-only Garmin egress. Environment allowlisting can reduce accidental propagation while preparing a stronger process boundary. Establish a controlled scheduler handoff that keeps the same Garmin owner, leases and cursors. Test that secrets are absent from unrelated processes and that single-scheduler continuity and rollback hold.

**Single-container follow-up.** The one-application Darkube staging image now starts separate UID 1000 web and UID 1001 worker processes from a root supervisor with explicit environment allowlists. This fixes the startup failure while keeping the web fail-closed guard. Residual risk remains: supervisor compromise reveals both credentials, and container runtime privileges or permissive proc policy can bypass this process boundary. A separate worker container remains the stronger deployment boundary. Validate actual Darkube restrictions before deployment; source changes alone do not prove hosted isolation.

### AOS-04 — Historical analytics have no practical per-request work budget

**Medium · Web and database availability · High confidence · Source-confirmed, throughput/deployment impact unmeasured · 4–7 days.** CWE-400, OWASP API4.

- **Evidence and root cause.** `src/lib/analytics-range.ts:9–33` accepts custom spans down to 1980. `src/features/garmin/wellness-read.ts:7,19–34` reads all matching records with provider JSON. `src/features/garmin/wellness.tsx:21–25,97–122,134–142` processes recorded samples and can allocate date-indexed chart arrays. `src/features/garmin/activity-read.ts:103–110` similarly materializes training history and its comparison range. These paths enforce grants and calendar validity without enforcing a bounded result or processing budget suitable for sustained historical growth.
- **Impact.** Large legitimate reads or repeated requests from a granted account can increase database, server and browser costs, potentially degrading the shared application and sync service. Real scale depends on historical coverage, role grants and deployment limits. Activity list paging is an existing mitigation for that table.
- **Remediation.** Set explicit per-query row, time and result budgets. Use bounded chunks or aggregate projections for long windows and stable paging for full-resolution inspection. Keep original data and established metric semantics. Use representative synthetic volumes and agreed latency/memory thresholds for acceptance.

### AOS-05 — Garmin success responses are buffered without an input-byte ceiling

**Medium · Worker resource availability · High confidence · Source-confirmed, resource exhaustion unmeasured · 3–5 days.** CWE-400, OWASP API4 and API10.

- **Evidence and root cause.** `src/features/garmin/client.mjs:29–47,51–62` applies a 20-second timeout and rejects redirects, but calls `response.arrayBuffer()` on every successful response before parsing. `src/features/garmin/worker.mjs:210–253` can parse, canonicalize, hash and archive the complete response, then decode FIT. `src/features/garmin/adapters.mjs:191–209` has a ZIP metadata-based expansion budget after the initial download. Raw FIT and JSON do not use that ZIP budget.
- **Impact.** Unexpected provider responses can create large memory spikes, long processing and repeated sync failures in a workload that handles historical archives. In the co-located topology an OOM can affect web availability too. Fixed official HTTPS origin, timeout and worker scheduling constrain exposure. The concern is defensive handling at an upstream trust boundary.
- **Remediation.** Measure normal provider payload distributions and enforce dataset-specific streamed byte, decode and batch budgets. Bound expanded data independently. Record sanitized size/error categories and preserve the cursor or a durable retry record on rejection. Validate using mocked streams and realistic synthetic FIT fixtures, without truncating accepted original files or losing history.

### AOS-06 — Security-sensitive actions lack a durable attributable audit trail

**Medium · Security logging and detection · High confidence · Source-confirmed at application layer · 4–7 days.** CWE-778, OWASP A09, ASVS logging and error handling.

- **Evidence and root cause.** Credential mismatch and disabled users return null in `src/auth.ts:17–29`; logger hooks at `src/auth.ts:44–48` use generic messages. `src/lib/actions.ts:7–17` logs only unexpected failure. `src/features/settings/service.ts:23–46`, `src/features/settings/viewers.ts:21–44`, `src/app/change-password/actions.ts:12–24` and `src/features/garmin/settings-action.ts:11–36` change sensitive state without an attributable security event write. `prisma/schema.prisma:75–105,200–211` stores assignment state and sync outcomes with a different purpose. FIT reads have no dedicated event in the handler at `src/app/(workspace)/garmin/activities/[id]/fit/[hash]/route.ts:8–26`.
- **Impact.** Incident responders have limited evidence for who changed grants, reset a password, accessed an export or repeatedly hit a deny boundary. Current rows and generic errors provide partial evidence. External log features and retention remain unverified.
- **Remediation.** Emit structured, access-controlled events with actor or pseudonym, subject class, action, result, timestamp and correlation ID. Cover auth/throttle summaries, deny boundaries, privilege changes, password rotations/resets, sync controls and sensitive downloads. Commit change events consistently with the underlying state. Set retention and alert thresholds. Exclude credentials, cookie values, raw provider payloads, precise location, sensitive query strings and health values.

### AOS-07 — Public readiness probes perform database work on every request

**Low · HTTP readiness and database availability · High confidence · Source-confirmed, local readiness healthy · 1–2 days.** CWE-400, OWASP API4.

- **Evidence and root cause.** `src/app/api/readiness/route.ts:2–16` is dynamic and calls six PostgreSQL statements on each configured request. There is no app-layer auth, probe rate limit or bounded readiness reuse. `src/app/api/health/route.ts:1–2` already provides a separate process-only liveness check.
- **Impact.** If ingress exposes readiness to arbitrary clients, repeated requests add database load even without an application session. Response bodies are generic and carry no database row contents. Actual reachability and saturation were unverified.
- **Remediation.** Restrict readiness to trusted probes and bound database check latency. Minimize or briefly reuse probe results where appropriate, keeping schema checks in deployment verification. Preserve distinct process liveness and confirm degraded readiness on a disposable DB.

### AOS-08 — Low-severity minimatch advisory in the tooling graph

**Low · npm build tooling · High confidence · Confirmed by npm audit and installed graph · 0.5–1 day.** GHSA-3924-r96c-gp9w, CWE-1321, SCVS component analysis. Advisory CVSS 3.1 is 3.7.

- **Evidence and root cause.** `package-lock.json:5476–5488` pins transitive dev dependency `minimatch` 11.0.9 in the affected 11.0.6–11.0.9 interval. `npm explain minimatch` traces this copy to lint tooling. The production-only graph has no advisory for it. `Dockerfile:27–39` copies the full operator dependency directory into the staging image.
- **Impact.** The affected matcher cache can be bypassed in consumers described by the advisory. A reachable application feature using the affected tooling was not identified. Full-image inclusion is broader than web or worker runtime needs.
- **Remediation.** Refresh the affected lockfile entry through a compatible dependents update or narrow override. Re-run both audits and lint/build. When separating operator tooling, retain only packages each target genuinely needs. [GitHub advisory](https://github.com/advisories/GHSA-3924-r96c-gp9w)

### AOS-09 — Garmin settings validate an operation after a possible write

**Low · Garmin administration integrity · High confidence · Source-confirmed · 1–2 days.** CWE-20, ASVS validation and business logic.

- **Evidence and root cause.** `src/features/garmin/settings-action.ts:7–24` reads the operation and upserts the connection before checking the allowlist. An invalid command returns from the transaction normally. `prisma/schema.prisma:166–173` defaults a newly created connection to enabled. Existing leases, cursors and archives are untouched by this validation path.
- **Impact.** An authenticated Athlete can have connection state initialized despite an invalid response. A configured scheduler may subsequently see that default state. The worker already has a separate eligible startup path that can initialize a connection at `scripts/garmin-sync.mjs:112–127`. No role bypass or historical data loss follows from the observed action.
- **Remediation.** Parse the operation before any write. Return a consistent invalid result and keep intentional first-time setup explicit. Test that invalid owner requests leave connection/job state unchanged and that valid controls preserve history and fencing.

## Potential weaknesses

### AOS-P01 — Effective database grants could give web, worker or operator more access than required

**Medium if overgranted · Database privilege boundaries · Moderate confidence · Repository evidence only, live grants unverified · 3–6 days.** CWE-250, OWASP A05.

- **Evidence and root cause.** `src/lib/db.ts:1–5`, `prisma/schema.prisma:1–8`, `scripts/garmin-sync.mjs:17–18`, and `docs/operations/DEPLOYMENT.md:5–18` use a conventional configured DB URL and shared schema. Checked-in migrations define relationships and constraints, with application-enforced tenant isolation. Production users, grants and network policies are managed outside Git.
- **Impact.** Overprivileged runtime roles would widen disclosure, alteration and deletion scope after an independent credential or process compromise.
- **Remediation.** Obtain a sanitized role/grant inventory for each environment. Use separate least-privilege app, worker, migration and backup identities. Verify encrypted connections and private network reachability. Rehearse on synthetic data including advisory-lock and migration behavior.

### AOS-P02 — Browser history and open tabs can retain content after account transitions

**Medium if a shared-device browser restores private content · PWA privacy · Moderate confidence · Cache Storage tested separately, history and physical devices unverified · 2–4 days.** CWE-525, ASVS client-side data protection.

- **Evidence and root cause.** `public/sw.js:4–14,21–36` persists only the offline shell. `src/app/logout/actions.ts:1–3` clears the session through Auth.js and does not coordinate tab state. `src/app/(workspace)/layout.tsx:4–8` makes protected rendering dynamic. Browser back/forward snapshots, existing tabs, installed-app process state and saved FIT files are separate mechanisms.
- **Impact.** An already rendered health or location view could remain visible on a shared device after logout or revocation, depending on browser behavior. Fresh server reads remain subject to current grants.
- **Remediation.** Test back/forward restoration, multi-tab logout, lock/sleep and account switching with Chromium and physical iOS/Android. Evaluate lifecycle revalidation and cross-tab logout signaling if stale views are observed. Document handling of user-saved exports.

## Defense in depth

### AOS-D01 — Define and enforce browser security headers at the trusted boundary

**Low · Web and ingress · High confidence in source state · Live headers unverified · 2–4 days.** CWE-693, OWASP A05.

- **Evidence and rationale.** `next.config.ts:2–14` disables the powered-by header and configures only worker-specific headers; the FIT handler sets `nosniff`. `docs/operations/DEPLOYMENT.md:5–12` depends on trusted HTTPS ingress. Browser header policy can be managed at ingress.
- **Impact and remediation.** Missing protection would reduce resilience to script injection, framing and referrer leakage. Audit live configuration through owner evidence. Stage CSP report-only, then enforce compatible script/style/worker directives and `frame-ancestors`. Verify HSTS scope, referrer policy and permissions policy with Next.js, PWA and charts.

### AOS-D02 — Pin build inputs and attest release artifacts

**Low · CI, Docker and dependency supply chain · High confidence · Source-confirmed hardening opportunity · 2–4 days.** OWASP A08, SCVS build and component integrity.

- **Evidence and rationale.** `.github/workflows/dependency-audit.yml:6–16`, `.github/workflows/setup-validation.yml:7–30`, `Dockerfile:1–5,16–19,27–39` and `compose.yaml:1–4` use mutable version tags. The npm lockfile and read-only workflow token are meaningful safeguards. CI currently checks npm advisories, not container OS packages or provenance.
- **Impact and remediation.** Upstream tag movement or package build changes could alter CI or deployment artifacts. Pin Actions by commit and base images by digest with automated upgrades, inventory lifecycle scripts, scan built images and attach an SBOM/provenance record to the exact approved digest. Review external Darkube build and deploy policy with the operator.

### AOS-D03 — Minimize permissions and data contracts before expanding the product

**Informational · Multi-athlete and MCP readiness · High confidence · Source-reviewed design recommendation · 3–6 days for design.** OWASP API1, API3, API5, ASVS access control.

- **Evidence and rationale.** `src/features/settings/service.ts:16–36` lists and permits selecting globally provisioned Coaches for the single-workspace product. `src/lib/domain.ts:29–50` resolves one active assignment; `prisma/migrations/202611280001_initial/migration.sql:28–29` constrains one active Coach per athlete. `src/features/garmin/activity-read.ts:65–87` and `src/features/garmin/wellness-read.ts:7,19–34` still return provider JSON internally. `docs/integrations/MCP_READINESS.md:1–28` describes prospective capability boundaries.
- **Impact and remediation.** Broader tenancy or direct reuse of internal reader outputs could disclose unneeded personal or provider data. Require explicit eligible Coach relationships, unambiguous workspace binding, operation-specific permissions, minimized versioned DTOs and consent gates. External integrations also need token expiry, audience, revocation and auditability. Keep original FIT, GPS, raw records and account mutations outside initial integration capabilities.

## Areas requiring operator evidence

See [verification limits in the report](SECURITY_AUDIT_REPORT.md#verification-limits). Those areas are tracked as unknowns and are excluded from severity totals.
