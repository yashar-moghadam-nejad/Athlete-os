# Database and authentication — staging
Status: auth implementation passed CI and merged to staging; cloud database setup has been reported by the owner and still requires real connection and login acceptance.

- Five domain tables and an operational login-throttle table. Initial Prisma migration includes PostgreSQL partial unique indexes and checks.
- Credentials-only Auth.js with eight-hour JWT sessions, Argon2id, normalized email, mandatory first password change, session version rechecked on protected requests. Global fixed-window login cap 25 valid-format attempts per five minutes (shared for two users; a deliberate small-MVP tradeoff and a possible denial-of-service vector). Change-password cap 8/5 minutes per existing account. No public signup.
- In Darkube set private PostgreSQL DATABASE_URL, independent high-entropy AUTH_SECRET, and AUTH_URL equal to the exact HTTPS app origin. Set AUTH_TRUST_HOST=true only behind the trusted Darkube ingress that validates/overwrites Host and forwarded headers. Do not paste secrets into GitHub/chat. Use HTTPS only for real login.
- Migration is a separate operation: run the image's migration build target or a trusted one-off Node environment with locked deps and the same private network, using npm run db:migrate. Never run a migration on every app replica start.
- Initial accounts: run npm run db:provision from a trusted migration environment, supplying JSON via stdin (keys athlete and coach; each has email, displayName, password). Use independently generated random temporary passwords of at least 16 characters. Do not save the input in Git, shell history, logs or an exposed path. No account details are printed. Script refuses a nonempty users table. Transfer each password privately; forced change on first login.
- /api/health remains process liveness; /api/readiness returns 503 until the database schema and auth secret are configured. Readiness is not an end-to-end login test.
- Runtime must not be rolled out until migration, configuration, and operator access are verified. Use staging database and secrets separate from production. Manual HTTPS login, logout, change-password, revoked-session, role and browser acceptance remain required.
- No domain CRUD or account editing/revocation UI in this issue. These follow their own issues. Server-side transaction-level authorization and shared-data concurrency are Issue #4.

## Darkube staging maintenance (no third service)
The default staging image includes /app/operator with locked dependencies, Prisma schema/migrations, and the initial provisioning script. The final process remains the non-root Next.js server; neither migration nor provisioning runs automatically. Use the existing staging app terminal only, after deploying the reviewed image with /api/health as HTTP readiness temporarily. Check that the configured private DATABASE_URL points to the intended staging database without printing it. Run:
```sh
cd /app/operator
npm run db:migrate
```
Then run the provision script with operator-supplied JSON via stdin from a trusted terminal; never put passwords in command-line arguments, chat, source, or terminal history. Confirm /api/readiness returns 200, test both real accounts and password changes, then set app readiness to /api/readiness. The extra staging operator dependencies increase image size; for a future production release, use the runner build target and independent migration infrastructure.

## Administrative password recovery
A trusted operator can run `node /app/operator/scripts/reset-password.mjs` with a JSON object containing `email` and a newly generated temporary `password` (16–128 characters) provided via stdin. Never paste credentials into command history, GitHub, or chat; use a hidden prompt or trusted input mechanism. Existing sessions are invalidated and first-login password change is required again. The script updates only an active account and never prints its email or password.
