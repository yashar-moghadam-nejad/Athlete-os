# Staging repository audit

Audited tree: `5b676e5eec0199445dd29c423ac3794d8bd14021`, merge of [PR #51](https://github.com/yashar-moghadam-nejad/Athlete-os/pull/51). V2 (#39), Garmin scheduler (#38), recovery (#37), ingestion (#36), and training removal (#34) precede it.

```mermaid
flowchart LR
  Browser --> App["Next.js App Router / Persian PWA"]
  Browser --> SW["Public offline shell"]
  App --> Auth["Auth.js JWT + active user/version"]
  Auth --> Scope["Garmin grants / domain scope"]
  Scope --> Pages["RSC analytics + Prisma queries"]
  Scope --> Services["Races, body, settings services"]
  Pages --> DB[(PostgreSQL)]
  Services --> DB
  Supervisor --> Worker["Garmin CLI worker"]
  Worker --> Garmin["Official Personal API"]
  Worker --> Normalize["Provider adapters + FIT SDK"]
  Normalize --> DB
```

## Inventory

| Boundary | Entry points and dependencies |
|---|---|
| Web | Root redirects; login and temporary-password routes; dynamic workspace layout with role-aware shell; dashboard, activities and activity detail, health hub and metric detail, recovery, performance hub and metric detail, body, races, more, settings, install. `/garmin/*` preserves specialist and compatibility routes. |
| Server actions | Login/logout, password rotation, race changes, body changes, profile/Coach/Viewer grants, Garmin sync settings. Forms validate with Zod or date/domain validators and re-resolve actor for protected operations. |
| HTTP | Auth.js credentials/session/CSRF catch-all, public liveness and DB readiness, owner-only FIT download with link ownership, SHA-256 integrity and no-store. |
| Garmin reads | Activities, fitness/training, wellness and dashboard TSX own Prisma queries. Provider vocabulary and calculations are in metrics, format, training-summary and adapters. |
| Shared management | Body service + typed analytics/forms; race service + lifecycle/primary rules; settings and Viewer services + optimistic versioning. DB mutation policies use an athlete transaction lock and recheck actor and assignment. |
| Client and offline | Client charts, panel/touch controls, install/update UI and password visibility. Public service worker caches only the offline file. Workspace boundary supplies localized retry; specialist routes use Suspense skeletons. |
| Ingestion | Supervisor starts the web process and optional worker. CLI holds a dedicated PostgreSQL advisory lock; worker claims leased, fenced dataset jobs, persists atomic archives/records/samples, and schedules details and FIT acquisition. Personal API client, adapters, fflate and Garmin FIT SDK are separate from app rendering. |
| Toolchain | Node 24, npm lockfile, Next 16, React 19, strict TypeScript, Tailwind/PostCSS, ESLint, PostgreSQL/Prisma, Argon2, Zod, Docker Compose, multistage Darkube image, GitHub Actions validation and audit. |
| Tests | Calendar/chart/metrics pure tests; auth, migration and Garmin DB tests; mock transport/worker and container supervisor tests; credential, race/body, Garmin and Viewer HTTP; Playwright device widths, axe, PWA, error retry, annual HRV and 20k FIT. Browser suite runs separately from checked-in CI. |

## PostgreSQL entities

`User`, `AthleteProfile`, `CoachAssignment`, `ViewerAssignment` and `LoginThrottle` hold account/access and operational state. `Race` and `BodyAnalysis` are athlete-owned, audited and versioned. `GarminConnection` owns `GarminJob`, `GarminRun`, `GarminArchive`, `GarminRecord` and `GarminFileLink`; `GarminSample` identifies full-resolution observations by record/series/ordinal. Content-addressed `GarminFile` owns bytes; an athlete/activity link is required for access.

Seven immutable migrations introduce the initial schema, body composition, historical workout tables and their retirement, Garmin, Coach sharing and Viewer/username support. SQL also enforces invariants outside the Prisma index list, including active Coach membership and case-insensitive email. Visit [technical debt](TECHNICAL_DEBT.md) for confirmed defects, maintenance risks and disposition.

## Security and dependency boundaries

Web and worker have separate entry points and share PostgreSQL. Web authenticates with Auth.js and checks current active status/session version. Shared reads require assignment and area grants. Race/body transactions enforce role rules; Garmin connection and original FIT/raw GPS remain owner-only. External API secrets are read by the CLI and omitted from browser data. Service worker persistence is restricted to public HTML. Production configuration remains owner-controlled.

No architectural need for a separate service is visible at this scale. Largest units include the activity view, wellness view, Garmin worker, and global styles. The analytics views currently depend on other view modules for URL or JSON utilities. A dependency graph and dead-reference scan are included in the cleanup checkpoint.
