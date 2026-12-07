# Security and privacy model

| Capability | Athlete | Active assigned Coach | Active assigned Viewer |
|---|---|---|---|
| Activity and performance, health, recovery | Own data | Individually granted per area | Individually granted per area |
| Body and races read | Own data | Allowed by active assignment | Individually granted |
| Body writes | Own data | Denied | Denied |
| Race writes | Own data | Allowed by active assignment | Denied |
| Grants, Garmin administration, raw Garmin, GPS and FIT downloads | Owner only | Denied | Denied |
| Own account | Password, display name, sign out | Password, display name, sign out | Password and sign out |

## Sign-in and session lifecycle

Auth.js uses Argon2id and normalized username/email identifiers. Known aliases share one PostgreSQL account budget of 12 attempts in a five-minute window. Unknown identifiers use 4,096 keyed buckets and run dummy password verification when admitted. Credential failures and throttle responses share the same user-facing outcome. Each web process admits four sign-in verifications concurrently. The limit protects Argon2 and database work across all credential entry points. Sustained ingress saturation or attempts targeting the same account can still delay sign-in. An operator can remove only that account's expired or known affected login counters from the authentication table after investigating the event. Never change passwords as a routine throttle remedy.

An optional per-source account budget allows eight attempts per five-minute window using one of 64 keyed slots per known account. This requires `AUTH_TRUST_CLIENT_IP=true` and one ingress-replaced canonical `X-Real-IP` value. Other forwarded client-IP headers are ignored. Absent or malformed source headers fall back to the account budget. Configure ingress rate, request size and concurrency ceilings for flood protection, particularly for unknown identifiers. Apply equivalent configuration on every replica. The account counters are database-backed, while the concurrency cap is per process.

A signed Auth.js credential JWT binds to a database session with an absolute eight-hour expiry. Both protected requests and the session endpoint verify the current active account, session version, expiry and session row. Read checks share the result only within a server render. Sensitive mutations repeat session and role checks in their existing transaction. Both sign-out entry points retire the requesting session. Password changes and operator resets expire all sessions. PostgreSQL advances the account version when an account is deactivated, reactivated or changes role. Grant changes take effect on subsequent requests. Previously rendered content and owner-saved files have their own lifecycle.

## Data and runtime boundaries

Protected responses use no-store behavior. The PWA caches a public offline shell, strips stale app-owned cache entries on UI logout, notifies open tabs and revalidates browser back/forward snapshots. FIT downloads verify the owner link, length and digest. Auth.js handles credential CSRF and Next.js retains Server Action origin checks. Trusted ingress validates forwarded host and binds HTTPS to the configured origin.

The single Darkube image runs web and Garmin under separate UIDs and explicit process environments. A root supervisor holds platform secrets; the worker keeps provider bearer tokens in memory. Manual operator tools and their dependency closure reside under root-owned mode-0700 `/opt/athlete-admin`, inaccessible to both runtime UIDs. The command launcher passes only an explicitly authorized database connection and a fixed minimal environment to the administrative child. Never persist an elevated operator database URL as a runtime secret; shared owner-level `DATABASE_URL` still limits database-level isolation. Separate containers provide stronger isolation when available. PostgreSQL roles restrict the web, worker and operator to their workload responsibilities. The optional DB readiness probe requires a dedicated bearer secret, reuses results for five seconds and bounds probe work. Use process liveness for restart handling and run schema checks at migration time.

Successful security transitions and FIT accesses are attributed through database events. Store these events and aggregated denial logs in protected retention with restricted readers. They carry local account IDs and action categories, with no passwords, addresses, tokens, provider payloads or health values. Operator resets record the subject and use the platform's operator execution record for attribution. [Deployment](../operations/DEPLOYMENT.md) · [Infrastructure verification](INFRASTRUCTURE_VERIFICATION.md) · [MCP readiness](../integrations/MCP_READINESS.md)

## V5 external integration boundary

The owner alone can create or revoke independent integration credentials through authenticated Settings actions that recheck the session and athlete lock. Credentials are scoped, expiring, hashed at rest and immutable except revocation and operational accounting. A separate affirmative live-mode consent and Garmin terms confirmation are required for relevant scopes. Tokens cannot invoke web sessions or mutations. Requests recheck active owner binding and credential under a database row lock; a durable per-token budget is charged before query work. All outputs are no-store, bounded, and projected by a deny-by-default registry. [Integration security, residual risks and validation](INTEGRATION_VALIDATION.md).
