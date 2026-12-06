# API security inventory

Baseline `33af05271e52a1564afc911accb93f57af496f0c` on `staging`. Routes were enumerated from tracked App Router entry points and checked against the production build manifest. Action exports were enumerated from all seven `"use server"` modules. Auth.js actions were checked against the installed lockfile versions. References below point to baseline source.

## Route handlers

| Method and path | Authentication and authorization | Validation and output | Source |
|---|---|---|---|
| GET `/api/health` | Public liveness | No inputs or database access. Returns service label and status with `no-store`. | `src/app/api/health/route.ts:1–2` |
| GET `/api/readiness` | Public readiness at the app layer | Verifies environment presence and schema on PostgreSQL. Returns only 200/503 and generic status with `no-store`. Per-request database work merits ingress restrictions (AOS-07). | `src/app/api/readiness/route.ts:3–16` |
| GET `/garmin/activities/[id]/fit/[hash]` | Current active, non-temporary Athlete session and owner profile. Link must match resolved athlete, activity and digest. | Numeric ID, lowercase SHA-256. Checks length and digest. Attachment with `private, no-store` and `nosniff`. 401 for ineligible session, 404 for role, invalid input or missing link, 500 for failed integrity. No handler-specific throttle. | `src/app/(workspace)/garmin/activities/[id]/fit/[hash]/route.ts:6–26` |
| GET, POST `/api/auth/[...nextauth]` | Auth.js credentials only. Subactions below. | Framework dispatch, CSRF, redirects and session cookies. Login schema and throttle also protect the server action. | `src/app/api/auth/[...nextauth]/route.ts:1–3`, `src/auth.ts:8–48`, `package-lock.json:50–59,5605–5617` |
| GET `/manifest.webmanifest` | Public generated metadata route | Static PWA manifest of public icons, scope, theme and start URL. No user data. | `src/app/manifest.ts:1–22` |

Next.js can supply HEAD/OPTIONS for route handlers. HEAD follows GET semantics where synthesized. OPTIONS advertises supported methods without granting cross-origin access. No explicit HEAD, OPTIONS or additional method handlers are defined in the repository. Unsupported Auth.js actions are rejected or mapped to framework error/redirect responses.

### Auth.js dispatch under `/api/auth`

| Subpath and method | Auth and input | Output and handling |
|---|---|---|
| GET `/providers` | Public | Configured credentials-provider metadata, auth paths. |
| GET `/csrf` | Public | CSRF token for the caller and matching framework cookie. |
| GET `/session` | Optional session cookie | JSON session or null. Auth.js verifies the JWT and can refresh it. Returns minimal identity plus ID and version, independent of the application's DB-backed active check (AOS-02). Read response is private and no-store. |
| POST `/session` | CSRF plus session cookie for an authenticated result | Server JWT callback ignores submitted session data for claims. Identity comes from signed token. Same application-state caveat as GET. |
| GET `/signin`, `/signin/credentials` | Public | Custom sign-in page redirect. Auth.js handles callback URL policy. |
| POST `/callback/credentials` | CSRF, then identifier and password | Bounded identifier and password fields, global throttle, dummy hash path, active account check. Issues JWT cookie on success and generic failure otherwise. |
| POST `/signin/credentials` | CSRF | Dispatch is available in Auth.js. Credentials are authenticated by the callback path. |
| GET `/signout` | Public confirmation page | Renders confirmation. Does not perform sign-out. |
| POST `/signout` | CSRF. Cookie needed for a meaningful sign-out | Clears caller's session cookie and uses Auth.js redirect policy. See AOS-02 for server-side invalidation. |
| GET `/error`, `/verify-request` | Public framework pages | Framework error and verification messages. Email verification provider is absent. |
| GET `/callback/credentials`, GET `/webauthn-options/*`, provider-less or unknown-provider auth paths | Framework dispatch boundary | No GET credentials authentication, configured OAuth callback or WebAuthn provider. Request shapes with unsupported subactions/providers are handled by Auth.js. |

Dispatch sources from installed `@auth/core` 0.41.3 include `lib/index.js:25–69`, `lib/utils/web.js:86–115`, `lib/actions/session.js:4–51` and `lib/actions/signout.js:9–29`. Repository auth callbacks are at `src/auth.ts:17–42`. The app has no JSON registration, password-reset, Garmin webhook, analytics or MCP API. Operator scripts are executed by trusted operators, outside HTTP.

## Server Actions

All 11 exports are listed. They are framework POST operations associated with rendered pages. There are no stable per-action REST URLs. Protected submissions are checked again by the action/service, even when UI controls are hidden.

| Export and normal page | Authentication and authorization | Validation and output | Source |
|---|---|---|---|
| `login` on `/login` | Public entry, credentials validated in Auth.js | String fields passed to shared credentials schema/throttle. Fixed success page and generic errors. | `src/app/login/actions.ts:6–13`, `src/auth.ts:8–30` |
| `logout` on authenticated UI and forced-change page | Cookie cleared for requesting browser. Works without a DB actor lookup | Fixed redirect. No caller-supplied target. | `src/app/logout/actions.ts:1–3` |
| `changePassword` on `/change-password` | Active current-version account, including temporary-password state and Viewer. Own account only | Current password, 12–128 character replacement, confirmation, per-account throttle, optimistic session version, logout. | `src/app/change-password/actions.ts:9–24` |
| `saveBody` on `/body` | Active non-temporary Athlete, own profile rechecked under lock | Validates operation, date, typed metrics and object/version for edits. Returns bounded error state or redirect. | `src/app/(workspace)/body/actions.ts:8–16`, `src/features/body/service.ts:16–43,62–81` |
| `deleteBody` on `/body` | Same as saveBody | Delegates to validated body mutation, including confirmation, athlete scope and object version. | `src/app/(workspace)/body/actions.ts:17–19`, `src/features/body/service.ts:62–81` |
| `raceAction` on `/races` | Active non-temporary Athlete or actively assigned Coach. Viewer denied under server policy | Validated operation, status, date, numeric fields and HTTP(S) URL. Object scope, version and primary-race constraints. Result redirect. | `src/app/(workspace)/races/actions.ts:5–7`, `src/features/races/service.ts:12–17,30–60`, `src/lib/validation.ts:36–40` |
| `profileAction` on `/settings` | Active non-temporary Athlete/Coach, own user. Viewer denied | Bounded new/previous display name and optimistic compare at write. Result redirect. | `src/app/(workspace)/settings/actions.ts:6–8`, `src/features/settings/service.ts:6–14` |
| `coachAction` on `/settings` | Current Athlete, own profile under lock | Grant/revoke enum, UUIDs, expected prior assignment and active Coach check. Result redirect. | `src/app/(workspace)/settings/actions.ts:9–11`, `src/features/settings/service.ts:23–37` |
| `sharingAction` on `/settings` | Current Athlete, own active Coach assignment under lock | Assignment UUID, version and explicit analytics checkboxes. Result redirect. | `src/app/(workspace)/settings/actions.ts:12–14`, `src/features/settings/service.ts:40–46` |
| `viewerAction` on `/settings` | Current Athlete, own Viewer assignment under lock | Operation enum, role and availability, username/UUID/version, grant booleans. Revoke/restore clears grants. Result redirect. | `src/app/(workspace)/settings/actions.ts:16–18`, `src/features/settings/viewers.ts:21–44` |
| `syncAction` on `/settings` | Active non-temporary Athlete and own profile | Enable/disable/sync/history/retry, transactional connection lock and job guards, status redirect. Invalid operation can initialize connection state (AOS-09). | `src/features/garmin/settings-action.ts:7–36`, `src/features/garmin/access.ts:7–16` |

## Shared HTTP and browser controls

- Next.js Server Actions retain the installed framework's host/origin validation and default 1 MiB body ceiling for the normal Node action handler. An absent Origin can reach framework warning paths. Ingress must validate the external Host and replace forwarded headers. The action ceiling does not cover the separate Auth.js route body. The latter validates parsed credentials and relies on framework/ingress for transport limits. No custom CORS policy or cross-origin allowlist is configured. `next.config.ts:2–14`, `node_modules/next/dist/server/app-render/action-handler.js:423–464,509–655`, `docs/operations/DEPLOYMENT.md:5–12`.
- Login consumes the shared admission budget and password change consumes a user-keyed budget. Other operations lack explicit per-client rate controls in their handlers. Common action failures map to status codes without returning stack traces. `src/auth.ts:18–29`, `src/lib/password.ts:17–30`, `src/app/change-password/actions.ts:12–24`, `src/lib/actions.ts:7–17`.
- Protected routes are dynamic. `/dashboard` composes only granted analytics and shared reads. `/activities` and `/activities/[id]` share implementations with legacy `/garmin/activities` paths. `/health` and `/health/[metric]` enforce separate health/recovery grants, `/garmin/health` needs health, `/recovery` and `/garmin/recovery` need recovery, and `/garmin/fitness` and performance detail need activities. The performance hub allows granted activities or body. `/body` and `/races` enforce service scopes. `/more`, `/install` and personal settings remain active-session pages. `/` redirects, and `/login` and `/change-password` mediate session state. `src/app/(workspace)/layout.tsx:4–8`, `src/features/garmin/access.ts:18–50`, `src/lib/domain.ts:18–51`.
- Public assets include fonts, PWA icons, `/sw.js` and the public offline shell. There is no checked-in site-wide CSP, anti-framing, HSTS or referrer policy. The worker script has explicit `no-store` and scope headers. Verify browser and ingress policies together. `next.config.ts:2–14`, `public/sw.js:1–37`.
