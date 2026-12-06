# Security checklist for changes and pull requests

Apply checks relevant to the change. Record the revision, environment, commands, results, linked evidence and any deferred control in the PR. Use synthetic data for verification. Keep provider keys, tokens, cookies, database URLs, PII, full health records and location data out of Git, logs, screenshots and issues.

## Identity and authorization

- [ ] Every new route, action and reusable service derives actor, current role, active state, temporary-password requirement and session validity server-side.
- [ ] Resolve athlete scope from current ownership or an active assignment and explicit grant. Scope object lookups and writes to it. Verify direct URLs and submitted object IDs across synthetic athletes.
- [ ] Confirm Athlete ownership, Coach grant behavior and Viewer read-only restrictions. Viewer can change their own password and sign out. Recheck grants and session inside sensitive write transactions.
- [ ] Test revoke, regrant, stale versions, deactivation, password rotation/reset and permitted logout behavior. Verify both fresh and parallel requests where relevant.
- [ ] New authentication paths preserve Argon2id, generic credential errors, secure cookies and account recovery. Bound attempts and limiter state at both app and trusted ingress.
- [ ] Verify configured HTTPS origin, cookie attributes, CSRF, trusted forwarded headers and redirect destinations in the intended environment.

## API and data access

- [ ] Inventory route handler methods and Server Action exports. Record caller role/scope, request and response schemas, error mapping, resource budgets and data sensitivity.
- [ ] Validate path, query and body data before writes. Bound lengths, query windows, pagination, upload/download sizes, nested structures and expensive queries. Define load expectations.
- [ ] Use parameterized operations for SQL. Preserve transactional guards, unique and foreign keys, optimistic versions and concurrency tests.
- [ ] Use response projections that exclude private provider data and unrelated identities. Test no-store for private pages, RSC responses and downloads. Review CORS and browser header policies.
- [ ] Verify least-privilege app, worker, migration and backup DB roles and encrypted connectivity. Rehearse clean and populated migration with rollback or restore evidence, including destructive changes.

## Garmin history and privacy

- [ ] Keep provider requests on approved origins with bounded retries, expiry handling and byte/decode limits. Use mocks or synthetic responses in tests.
- [ ] Preserve provider ownership checks, original response bytes and accepted FIT digests, sample fidelity, provider dates and historical cursor/repair records.
- [ ] Verify scheduler, lease and fence behavior across concurrent runs, disable, restart, bounded retries and recovery. No change should reset history implicitly.
- [ ] Limit raw source records, GPS and FIT downloads to authorized owners. Confirm privacy impact of rendering or exporting timestamps, exact locations, HRV, sleep and body metrics.
- [ ] Document retention, backup/export handling and owner-authorized deletion. Confirm owner and provider approval for new external data uses.

## Browser and PWA

- [ ] Keep authenticated responses outside Cache Storage, local/session storage and offline fallback. Validate logout, revocation, back/forward history, open tabs, installed-app behavior and shared-device account switches where relevant.
- [ ] Verify service worker registration, version updates and stale cache cleanup over a trusted origin. Cache only public allowlisted resources.
- [ ] Check CSP, anti-framing, referrer policy and third-party scripts. Review React serialization, DOM sinks and external links handling sensitive fields.

## Delivery, monitoring and integrations

- [ ] Audit full and production lockfiles. Review transitive packages, lifecycle scripts, affected image layers and immutable dependency/action/image references. Capture SBOM and provenance for releases when available.
- [ ] Keep credentials runtime-scoped per workload/environment. Check build context exclusions, CI permissions, non-root runtime, network access, resource limits and readiness policies.
- [ ] Log security-sensitive state transitions with safe actor attribution and correlation. Review retention, alerting and path/query redaction. Include a healthy and degraded check for critical flows.
- [ ] External capabilities require explicit registration, minimized versioned contracts, per-athlete and per-scope consent, expiry, audience, revocation and an audit trail. Keep administrative and raw export capabilities out unless separately approved.
- [ ] Confirm approved deployment settings and rollback before any rollout. Keep deployments, secret changes, live migration and external service access within separately authorized scope.
