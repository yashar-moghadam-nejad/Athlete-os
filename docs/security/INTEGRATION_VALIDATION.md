# V5 integration security and validation — candidate

## Design review

- Dedicated random 256-bit bearer credentials hashed with SHA-256, owner-only creation/revocation under existing athlete-scoped transaction, active owner/role check, expiry, locked recheck on every request.
- Per-credential independent grant list, separate live consent and Garmin terms confirmation, database allowlist and Garmin gate constraints; no live grants seeded.
- Fixed parameterized SQL with explicitly registered fields and athlete binding. Numeric JSON extraction only; no raw provider JSON, original FIT, GPS, secrets, sessions, user records, notes or arbitrary SQL exposed.
- Independent durable 60 requests per credential per 60-second fixed window; rate debit commits before query. Four concurrent admitted requests and 240 syntactically valid bearer attempts per minute per web process. Separate budget from web login. Request JSON 16 KiB; response 64 KiB; 2-second body read deadline; 4096 source rows; PostgreSQL 2-second statement/1-second lock timeouts and 3.5-second transaction deadline. No partial dense aggregates.
- Authenticated request audit stores connection ID, operation, registered dataset and fixed outcome only. Unknown/invalid/expired/revoked credential, throttling and failures use aggregated denial counters; no submitted strings, IP, token, hash or analytical values. Admission time is recorded as last access. Successful responses require audit insertion. Owner history is limited to 50 events; database owner is responsible for an approved retention policy.
- Cache-Control private, no-store; no browser CORS grant. Existing PWA excludes API navigation. Existing worker process and Docker topology unchanged.

## Least privilege database evaluation

The current web UID requires web-session, body/race mutation and Garmin web-reader privileges. V5 uses the same restricted web role (or existing shared URL if the operator has not separated roles) for fixed reads plus bookkeeping. The updated grants add only integration credential SELECT/INSERT/UPDATE and audit SELECT/INSERT to web, no access to worker. A standalone integration database role was evaluated but not introduced: another credential inside the same web process does not isolate a compromised web process, and unrestricted Prisma access is not exposed by this API. A future defense-in-depth phase should consider a separate projection-only role/views and athlete-scoped row-level security, with effective privilege checks. A shared database-owner runtime URL is a residual risk; scoped roles are preferable. No direct database access from Sites.

## Residual risks and activation conditions

- Ingress needs TLS, request size, concurrency/rate limits, and must not log Authorization or request/response bodies. Unknown-token flood can temporarily exhaust the integration process budget; valid credentials are still protected by their own database budget. Actual Darkube ingress, role grants, log configuration and provider terms require operator verification.
- Token is visible once to owner in an authenticated web action response; owner must transfer directly to protected Sites secrets, keep device/clipboard secure and revoke on suspected exposure. A compromised Sites project or client may disclose already-authorized data. Revocation cannot retract delivered results. The owner must review ChatGPT/Sites retention and Garmin terms before real data.
- Real event names are manually entered text; owner must avoid putting unrelated personal details in event names. Source dates/metrics are observations, not clinical advice or guarantees of complete records.
- Live activation is a separate owner decision; tests exercise live-mode code only with fictional records in a disposable database.

## Validation evidence and remaining work

Repository schema, adapters, metric registry, read services, security model and installed synthetic MCP structured contract were inspected. The installed bridge returned the expected synthetic group aggregates: running count 3, distance 24 km; swimming count 2, distance 2.8 km; cycling count 1, distance 30 km; strength count 1, distance null. This proves sample contract compatibility, not the new API's runtime correctness.

The following checks are wired into Setup validation for the pull request; results must be recorded from the actual workflow before merge:

| Check | Coverage | Status at authoring |
|---|---|---|
| integration-query.test.mjs | strict input, date range, projection, null, filters, aggregate-before-limit, stable grouping and coverage | Pending CI |
| integration-migration.test.mjs | additive migration on populated disposable schema, default deny, Garmin consent constraints, runtime role privileges | Pending CI |
| integration-http.test.mjs | missing/invalid/expired/revoked auth, scopes, cross-athlete isolation, injection, bounds, Tehran boundary, null/zero, all five projections, audit redaction, budgets, owner settings and UI issuance/revocation | Pending CI |
| Existing CI | npm lint/typecheck/build, Auth.js, Garmin DB/HTTP/worker/scheduler, migration, browser and container lifecycle | Pending CI |
| Actual Sites-to-new-API | separate owner-authorized synthetic credential and approved deployment | Not performed |
| Production migration, live Garmin or manual access | explicitly prohibited pending owner consent | Not performed |

No local dependency installation, production database inspection, deployment, merge or live credential provisioning was performed. The local execution environment could not resolve GitHub for a clone; repository edits were made through authenticated GitHub operations. Do not present this candidate as security-accepted until all applicable tests and review gates pass.
