# Athlete OS

**A personal operating system for athletic performance.**

Athlete OS brings recorded training, health, recovery, physical progress and race goals into one athlete-controlled workspace. It is designed for endurance and multisport athletes who want a useful daily briefing, deeper analysis when needed and selective access for their coach or trusted viewers.

The application has a Persian, right-to-left, mobile-first interface and is installable as a progressive web app (PWA). Accounts are operator-created; the workspace is not an open-registration fitness service.

[Product scope](docs/product/CURRENT_SCOPE.md) · [Documentation](docs/README.md) · [Architecture](docs/architecture/ARCHITECTURE.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md)

## Project status and functionality

V3 established the current product experience. V4 is a development candidate focused on application services, analytics performance, maintainability and operational tooling. V5 adds a synthetic-first, owner-controlled read-only analytical integration API for the existing external MCP bridge. Real-data access is disabled until explicitly authorized. The `staging` branch is the active integration branch; `main` is reserved for owner-approved releases. Features described here reflect the staging implementation, not a guarantee of hosted deployment or release readiness.

| Workspace | What it provides |
| --- | --- |
| **Today** | A chart-free daily briefing: completed-activity totals for the Tehran week, latest activity, condition metrics, sport-specific fitness, body measurements and a featured race. |
| **Activities** | Search and filters for Garmin activity history; running, cycling, swimming, strength, multisport and other recorded activities; available laps, sets, zones, FIT charts and original sample pagination. |
| **Health & Recovery** | Sleep, HRV, heart rate, energy expenditure, stress, movement and respiration, with source and freshness information where available. |
| **Progress** | Running and cycling VO₂ Max, observed training load and lactate threshold, dated trends, and device-aware InBody measurements and comparisons. |
| **Competitions** | Planned races, registration status, results, calendar countdowns and a primary race goal. |
| **Settings & More** | Account management, sharing permissions, Garmin connection and sync status, PWA installation guidance and sign-out. |

The athlete remains in control of their data. Access is determined by the current server-side role, assignment and explicit grants.

| Role | Responsibilities |
| --- | --- |
| Athlete | Owns records, controls sharing and Garmin administration, manages competitions, and can access original FIT, GPS and raw records. |
| Coach | An active assigned coach can manage competitions, read body records and view enabled analytics areas. |
| Viewer | Read-only access to explicitly granted areas; can change their own password and sign out. |

[Full scope](docs/product/CURRENT_SCOPE.md) · [Authorization matrix](docs/security/SECURITY_MODEL.md) · [V4 delivery evidence](docs/archive/architecture-v4/DELIVERY_REPORT.md)

## AI integration (V5)

[Integration API, authentication and existing ChatGPT Sites bridge setup](docs/integrations/AI_INTEGRATION.md) · [OpenAPI](docs/integrations/openapi-v1.json) · [Validation and security](docs/security/INTEGRATION_VALIDATION.md). No database exposure, new service, or new MCP server is needed. The owner provisions a scoped, expiring credential in Settings; Garmin-derived data requires separate terms confirmation.

## Screenshots

The following captures use synthetic fixtures from the isolated V3 validation suite. They show the Persian RTL interface without exposing personal athlete records.

| Today | Health & Recovery |
| --- | --- |
| ![Today mobile dashboard](docs/archive/redesign-v3/screenshots/01-today-mobile.png) | ![Health and Recovery mobile overview](docs/archive/redesign-v3/screenshots/03-health-mobile.png) |

[More screens and responsive validation](docs/archive/redesign-v3/VALIDATION.md#screen-captures-and-design-comparison)

## Stack and architecture

Athlete OS is a modular monolith with an independently runnable Garmin synchronization worker. Application services enforce authorization and keep business logic separate from localized presentation.

| Layer | Technology |
| --- | --- |
| Web / PWA | Next.js App Router, React, Tailwind CSS |
| Language and validation | Strict TypeScript, Zod |
| Database | PostgreSQL, Prisma and versioned migrations |
| Identity | Auth.js, Argon2id |
| Garmin ingestion | Official Garmin Personal API, Garmin FIT SDK |
| Runtime and delivery | Node.js 24, Docker, GitHub Actions, Darkube |

```mermaid
flowchart LR
  Client["Browser / PWA"] --> Web["Web application"]
  Web --> Scope["Identity and authorization"]
  Scope --> Services["Feature services and analytics"]
  Services --> DB[("PostgreSQL")]
  Garmin["Garmin Personal API"] --> Worker["Garmin worker"]
  Worker --> DB
  Operator["Restricted operator tools"] --> DB
```

The diagram represents the separated deployment design documented on staging. It is not evidence that the live environment has completed that separation.

| Path | Purpose |
| --- | --- |
| `src/app/` | Routes, pages and server actions |
| `src/features/` | Feature services, analytics, views and Garmin adapters |
| `src/components/`, `src/lib/` | Shared components, contracts and application policies |
| `prisma/` | Schema and migration history |
| `scripts/` | Operator tools and synchronization entry points |
| `tests/` | Synthetic automated validation |
| `docs/` | Product, architecture, development, operations and historical evidence |

[Architecture guide](docs/architecture/ARCHITECTURE.md) · [Data model](docs/architecture/DATA_MODEL.md)

## Local development and database

Prerequisites: Git, Node.js 24 with npm, PostgreSQL 16 (or Docker with Compose), and permission to access the repository.

1. Check out the `staging` branch for development.
2. Copy [`.env.example`](.env.example) to an ignored `.env` file.
3. Set a unique local database password and independent random `AUTH_SECRET`. Set `AUTH_URL` to the exact local origin and `DATABASE_URL` to the disposable development database. The Compose password and URL must agree. Keep the Garmin scheduler disabled.

From the repository root in a POSIX shell:

```sh
npm ci
docker compose up -d db
set -a
. ./.env
set +a
npm run db:generate
npm run db:migrate
npm run check:db
npm run dev
```

Open `http://localhost:3000`. Use a disposable database and synthetic records; do not point development commands at a hosted database. For production-mode local testing, use `npm run build` and `npm start`. On constrained builders, the Dockerfile sets `NEXT_TELEMETRY_DISABLED=1`, `TOKIO_WORKER_THREADS=1` and `RAYON_NUM_THREADS=1`.

[Development and testing guide](docs/development/DEVELOPMENT.md) · [Environment and deployment settings](docs/operations/DEPLOYMENT.md#prepare-before-deployment)

## Initial users and account recovery

Provision accounts only from a trusted operator environment with a migrated database and generated Prisma client. The scripts accept JSON through protected stdin; do not put real passwords in command arguments, Git, issues or logs.

| Operation | Local operator command | JSON fields |
| --- | --- | --- |
| Initialize athlete and coach | `npm run db:provision` | `athlete` and `coach` objects, each with `email`, `displayName`, `password` |
| Create viewer identity | `node scripts/provision-viewer.mjs` | `email`, `username`, `displayName`, `password` |
| Reset password | `node scripts/reset-password.mjs` | `email`, `password` |

A created Viewer receives no athlete access until the athlete assigns the identity and selects grants in Settings. Password reset invalidates prior sessions and requires a password change on next sign-in. For the single-Darkube image, use the protected root terminal commands `node /opt/athlete-admin/admin.mjs provision`, `provision-viewer` or `reset-password` (same stdin formats). The separate operator image retains `/app/operator` paths. See the deployment guide for database identity requirements.

[Deployment and operator commands](docs/operations/DEPLOYMENT.md)

## Garmin integration and synchronization

The integration uses the official Garmin Personal API, a confirmed athlete profile and applicable provider terms. Connection setup and administration are owner operations. Keep provider credentials in restricted worker secrets and never include them in the web process, source control or fixtures. The worker maintains durable sync state, applies quotas and retry/backoff rules, and resumes historical cursors. The `staging` image runs its scheduler under a separate UID and process environment within the same container. An authorized operator can invoke `npm run garmin:sync`; do not start a competing scheduler.

[Garmin capabilities](docs/integrations/GARMIN-CAPABILITIES.md) · [Garmin operations](docs/integrations/GARMIN-OPERATIONS.md) · [Provider and MCP constraints](docs/integrations/MCP_READINESS.md)

## Tests and production build

Run these checks against disposable resources:

```sh
npm run lint
npm run typecheck
npm run build
npm run test:auth-db
npm run test:garmin
node --test tests/calendar.test.mjs tests/redesign.test.mjs tests/sharing-migration.test.mjs tests/viewer-migration.test.mjs tests/security-migration.test.mjs
npm audit --omit=dev --audit-level=high
```

Database tests require a migrated disposable database. Browser and HTTP tests use a production-mode build and synthetic records. Use the actual CI run and validation reports to establish test results for a particular commit; this README is not a test attestation.

[Test prerequisites and browser validation](docs/development/DEVELOPMENT.md) · [V4 validation evidence](docs/archive/architecture-v4/VALIDATION_REPORT.md)

## Docker and Darkube

The `staging` target packages the web and Garmin supervisor in one image and one running container. The `worker` target remains available for a separately deployed scheduler; the `operator` target runs one-shot migrations and account tasks. Build from the same reviewed commit:

```sh
docker build --target staging -t athlete-os:staging .
docker build --target operator -t athlete-os:operator .
```

Darkube uses the existing application, PostgreSQL database, port 3000 and trusted HTTPS ingress. The staging image also packages the locked Prisma CLI and account tools under root-only `/opt/athlete-admin`; migrations are manual: `node /opt/athlete-admin/admin.mjs migrate` from the trusted root terminal, after confirming the database and backup. Use `/api/health` for liveness and an authenticated internal `/api/readiness` probe when configured. [Rollout, variables and rollback](docs/operations/DEPLOYMENT.md)

## Security, privacy and recovery

- Deny-by-default server-side access checks derive athlete scope from current identity and grants.
- Argon2id password hashing, scoped login budgets and database-enforced session retirement protect identity.
- Original FIT, GPS and raw provider data are owner-only; preserve source precision and distinguish missing values from zero.
- The PWA caches a public offline document rather than protected pages or API responses.
- Keep production credentials and private records out of Git, logs, screenshots and synthetic fixtures.
- Maintain restricted backups and verify restoration of identity, domain and Garmin storage before relying on recovery.

These are design and implementation controls, not a claim that the hosted service is fully audited or risk-free.

[Security reporting](SECURITY.md) · [Security model](docs/security/SECURITY_MODEL.md) · [Remediation record](docs/security/REMEDIATION_REPORT.md) · [Backup and recovery](docs/operations/BACKUP-RECOVERY.md)

## Workflow and contributions

Use an issue, a focused branch from `staging`, a Conventional Commit and a pull request targeting `staging`. Include rationale, scope, commands, actual validation results and outstanding acceptance checks. Keep migrations additive where possible and preserve the historical migration chain. Owner approval is required before merging or releasing; `main` is the approved release branch.

[Contributing](CONTRIBUTING.md) · [Agent instructions](AGENTS.md) · [Release workflow](docs/releases/README.md) · [Changelog](CHANGELOG.md)

## Limitations and roadmap

- Garmin metric availability, historical coverage and freshness depend on the device and provider payloads.
- Offline mode offers a public fallback and online retry; full offline access to protected records is not supported.
- The weekly training planner and Workout Builder were retired by the December 2 scope decision. Completed-activity weekly summaries remain supported.
- Public registration, nutrition, billing, additional wearable integrations, AI and MCP are outside the current product scope. Any future integration requires separate product, security and provider approval.
- Live infrastructure acceptance and physical iOS/Android installation tests are separate from synthetic validation. Check the current release evidence before deployment.

[Current product scope](docs/product/CURRENT_SCOPE.md) · [MCP readiness](docs/integrations/MCP_READINESS.md) · [Historical evidence](docs/archive/README.md)

## راهنمای مالک

Athlete OS فضای شخصی مدیریت عملکرد ورزشی، فعالیت‌های ثبت‌شده، سلامت و ریکاوری، پیشرفت بدنی و اهداف مسابقه‌ای است.

برای ورود از نام کاربری یا ایمیل استفاده کنید. در بخش **بیشتر → حساب کاربری و تنظیمات**، دسترسی مربی و مشاهده‌گر و اتصال گارمین را مدیریت کنید. برای نصب در آیفون، در Safari از منوی اشتراک‌گذاری گزینه **Add to Home Screen** را انتخاب کنید. پیش از انتشار، از صحت محیط، نسخه پشتیبان قابل بازیابی و مجوز انتشار اطمینان حاصل کنید. اطلاعات شخصی و کلیدهای دسترسی را در مخزن قرار ندهید.

[مستندات پروژه](docs/README.md) · [راهنمای انتشار و بازگشت](docs/operations/DEPLOYMENT.md)

## V6 analytical API (work in progress)

The existing V5 API remains the supported runtime. See the [V6 audit checkpoint](docs/integrations/v6/AUDIT.md). New athlete-domain data must be reviewed for integration coverage; no new live access is enabled by this checkpoint.
