# Security and privacy model

| Capability | Athlete | Active assigned Coach | Active assigned Viewer |
|---|---|---|---|
| Activity and performance, health, recovery | Own data | Individually granted per area | Individually granted per area |
| Body and races read | Own data | Allowed by active assignment | Individually granted |
| Body writes | Own data | Denied | Denied |
| Race writes | Own data | Allowed by active assignment | Denied |
| Grants, Garmin administration, raw Garmin, GPS and FIT downloads | Owner only | Denied | Denied |
| Own account | Password, display name, sign out | Password, display name, sign out | Password and sign out |

Auth.js credentials use an eight-hour JWT, case-insensitive identifiers, Argon2id and a database-backed login throttle. Protected operations resolve current role, active state, password-change requirement and session version. Grant changes take effect on subsequent requests. Password rotation and administrative reset invalidate prior sessions via the version. Sign-out clears the browser session. Protected responses use no-store behavior and the service worker persists only the public offline page. FIT downloads verify the owner link, length and digest and return generic errors with no-store headers.

Auth.js handles credentials CSRF. Next.js Server Actions retain origin checks. Race links accept HTTP/HTTPS only, and user/provider fields render as React text. Worker endpoints use fixed official API origins with redirects rejected. SQL inputs in raw queries are parameters. Application and worker errors should log stable categories, never credentials, PII, raw payloads or location. Verify the trusted ingress validates forwarded host and binds HTTPS to the configured origin. See [validation evidence](architecture-v4/VALIDATION_REPORT.md).

Known boundaries include the global login throttle and the lack of per-token server revocation after browser sign-out. Owner-controlled password reset and account deactivation invalidate sessions at the protected boundary. Future integrations need scoped credentials and an independent revocation model. [MCP readiness](MCP_READINESS.md)
