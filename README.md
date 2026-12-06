# Athlete OS

Athlete OS is a private Persian RTL workspace for reviewing athletic activity, health, recovery and competition records. Its mobile-first web application can be installed as a PWA. The Athlete owns the workspace and controls data sharing with a Coach and Viewers.

[Documentation index](docs/README.md) · [Contributing](CONTRIBUTING.md) · [Security reporting](SECURITY.md) · [Changelog](CHANGELOG.md)

## Project status and functionality

V3 established the approved workspace interface. The V4 maintenance work on staging focuses on authorized analytics services, query and chart efficiency, operator tooling and documentation. See [current scope](docs/product/CURRENT_SCOPE.md) for what ships, and the [V4 delivery record](docs/archive/architecture-v4/DELIVERY_REPORT.md) for verification status.

- **Today** shows a chart-free briefing with the Tehran-week totals from completed activities, latest activity, condition metrics, sport fitness, body measurements and a featured competition.
- **Activities** provides Garmin history, sport/date filters, running, cycling, swimming, strength and multisport details, and recorded FIT charts and sample paging.
- **Health and Recovery** covers sleep, HRV, heart rate, energy expenditure, stress, respiration and movement where Garmin provides them.
- **Progress** covers running and cycling VO₂ Max, observed training load and threshold metrics, and device-aware InBody records.
- **More** links competitions, account/permissions settings, Garmin sync status, PWA installation and sign-out.

The Athlete manages their records, grants and connection. An active assigned Coach can manage competitions, read body records and view enabled analytics areas. A Viewer reads explicitly granted areas and manages their own password. See the [security model](docs/security/SECURITY_MODEL.md).

## Screenshots

Synthetic fixtures from the isolated V3 validation suite.

| Today on mobile | Health and Recovery on mobile |
|---|---|
| ![Persian RTL dashboard](docs/archive/redesign-v3/screenshots/01-today-mobile.png) | ![Persian RTL health overview](docs/archive/redesign-v3/screenshots/03-health-mobile.png) |

[Additional screen captures and viewport evidence](docs/archive/redesign-v3/VALIDATION.md#screen-captures-and-design-comparison)

## Stack and architecture

Next.js App Router, React, strict TypeScript, Tailwind CSS, PostgreSQL, Prisma, Auth.js, Argon2id, Zod, Garmin FIT SDK, Docker and GitHub Actions. Darkube hosts the existing deployment.

```mermaid
flowchart LR
  PWA["Web and PWA"] --> Auth["Identity and athlete scope"]
  Auth --> App["Application services and analytics"]
  App --> Postgres[(PostgreSQL)]
  Garmin["Garmin Personal API"] --> Worker["Garmin worker and adapters"]
  Worker --> Postgres
```

`src/app` contains web routes and actions. `src/features` implements feature services and views. `src/components` and `src/lib` provide shared UI and policies. `prisma` holds the schema and immutable migrations. `scripts` holds operator tooling, `tests` holds synthetic validation, and `docs` holds active and historical references. [Architecture and module guide](docs/architecture/ARCHITECTURE.md)

## Local development and database

Use Node.js 24 and npm. Run PostgreSQL 16 locally, either directly or with Docker Compose. Create an ignored `.env` from [.env.example](.env.example). Set unique random values for the database password and `AUTH_SECRET`. Set `AUTH_URL` to the exact local origin and `DATABASE_URL` to your disposable database. Use matching values in the Compose password and URL. Leave the Garmin scheduler disabled during local development. [Runtime settings and secret boundaries](docs/operations/DEPLOYMENT.md#prepare-before-deployment)

```sh
npm ci
docker compose up -d db
# Load your trusted local assignments for scripts that read process.env.
set -a
. ./.env
set +a
npm run db:generate
npm run db:migrate
npm run check:db
npm run dev
```

Open `http://localhost:3000`. Use `npm run build` then `npm start` for a local production-mode run. Set `NEXT_TELEMETRY_DISABLED=1`, `TOKIO_WORKER_THREADS=1` and `RAYON_NUM_THREADS=1` on constrained builders as in the Dockerfile. See [development and testing](docs/development/DEVELOPMENT.md).

## Initial users and account recovery

These operations require a trusted operator environment with a migrated database and generated Prisma client. Supply JSON on stdin through a protected input source. `npm run db:provision` accepts `athlete` and `coach` objects with `email`, `displayName` and unique temporary `password` values. On an existing workspace, the operator can create a Viewer identity using `node scripts/provision-viewer.mjs` with `email`, `username`, `displayName` and `password`. The athlete then assigns that identity and selects grants in Settings. `node scripts/reset-password.mjs` accepts `email` and a temporary `password`, invalidates prior sessions and requires password change at next login. [Deployment and operator commands](docs/operations/DEPLOYMENT.md)

## Garmin integration and synchronization

Garmin configuration is an owner action that requires the official Personal API key, confirmed profile ID and the applicable account terms. Keep the key in trusted runtime secrets. The worker observes recorded sync state, applies quotas/backoff and resumes durable cursors. Use `npm run garmin:sync` for an explicitly authorized invocation with a configured database. The `staging` image starts the five-minute scheduler with `GARMIN_SCHEDULER_ENABLED=true` under a separate UID and process environment in the same container. Keep the Garmin key out of the web process and account operator workloads. See [environment variables and maintenance](docs/integrations/GARMIN-OPERATIONS.md) and [provider restrictions](docs/integrations/MCP_READINESS.md).

## Tests and production build

```sh
npm run lint
npm run typecheck
npm run build
npm run test:auth-db
npm run test:garmin
node --test tests/calendar.test.mjs tests/redesign.test.mjs tests/sharing-migration.test.mjs tests/viewer-migration.test.mjs tests/security-migration.test.mjs
npm audit --omit=dev --audit-level=high
```

The DB tests need a migrated disposable database. HTTP and browser validation use a production-mode build and synthetic records. [Test prerequisites and browser commands](docs/development/DEVELOPMENT.md) · [V4 validation evidence](docs/archive/architecture-v4/VALIDATION_REPORT.md)

## Docker and Darkube

`docker build --target staging -t athlete-os:staging .` packages the single-container web and Garmin supervisor. Build `worker` for an optional separate private scheduler and `operator` for one-shot migrations and account tools. Darkube uses the existing web app, a private database, port 3000 and trusted HTTPS ingress. Use `/api/health` for liveness and an authenticated internal `/api/readiness` probe for DB availability. [Rollout and rollback](docs/operations/DEPLOYMENT.md)

## Security, privacy and recovery

Server actions and readers derive scope from current identity and grants. Login budgets are scoped per account, password hashes use Argon2id and session retirement is enforced in PostgreSQL. Original FIT and GPS stay owner-only. The PWA caches a public offline document. Protect database backups and include identity, domain and Garmin storage in restore checks. [Security model](docs/security/SECURITY_MODEL.md) · [Backup and recovery](docs/operations/BACKUP-RECOVERY.md) · [Remediation report](docs/security/REMEDIATION_REPORT.md)

## Workflow and contributions

Use an issue, a focused branch from `staging` and a PR into `staging`. Include change rationale, scope, commands and actual validation. Keep synthetic fixtures, migrations and current documentation in sync with behavior. Obtain owner approval before merging or releasing. [Contributor workflow](CONTRIBUTING.md) · [Agent instructions](AGENTS.md) · [Release process](docs/releases/README.md)

## Limitations and roadmap

Metric availability and history depend on supported devices, provider payloads and available backfill. The offline experience provides an online-retry screen. V4 local validation uses Chromium and disposable PostgreSQL. Hosted runtime conditions and physical device installation require separate acceptance. MCP is a future proposal requiring separate product, security and provider approval. [MCP readiness](docs/integrations/MCP_READINESS.md) · [Technical debt](docs/archive/architecture-v4/TECHNICAL_DEBT.md)

## راهنمای مالک

Athlete OS وب‌اپلیکیشن شخصی ورزشکار و مربی است.

برای ورود از نام کاربری یا ایمیل استفاده کنید. در **بیشتر → حساب کاربری و تنظیمات**، دسترسی مربی و مشاهده‌گر را مدیریت کنید. برای نصب در آیفون، در Safari گزینه **Add to Home Screen** را از منوی اشتراک‌گذاری بزنید. پیش از هر انتشار مجاز، نسخه پشتیبان قابل بازیابی و نشانی دقیق محیط را بررسی کنید. کلید گارمین و رمزها را در تنظیمات محرمانهٔ محیط نگه دارید.

[راهنمای انتشار و بازگشت](docs/operations/DEPLOYMENT.md) · [سوابق معماری و تحویل](docs/archive/architecture-v4/CHECKPOINTS.md) · [مستندات تاریخی](docs/archive/README.md)
