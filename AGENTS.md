# Athlete OS — Development instructions

## Product authority
Read `docs/BRD.md` first, `docs/TECHNICAL-DESIGN.md` second, and inspect `docs/prototype.html` for approved UI. If they conflict, BRD governs product behavior; flag conflicts rather than inventing requirements. Keep the prototype a reference only: never use its browser storage as the production persistence layer.

## Scope
One athlete and one coach; Persian RTL, mobile first. Shared weekly training plan, races and countdown, dashboard, authentication, settings and body composition (see docs/BODY-ANALYSIS.md). No Garmin, nutrition, actual activity tracking, billing, public registration or AI features.

## Required invariants
- Tehran timezone, Saturday–Friday calendar, Persian date display and validated date-only Gregorian storage.
- Athlete and authorized coach can manage both training and races; only athlete grants/revokes coach access. Enforce authorization server-side on every protected operation.
- Unlimited sessions per AM/PM slot. Past weeks read-only (including direct API requests); copying from past is permitted. No copying to any nonempty destination week; atomic all-or-nothing.
- Only one valid primary race per athlete; no negative countdown. Follow race status rules in technical design.
- Enforce concurrency/version and transaction rules in technical design. Never silently overwrite a concurrent edit.
- Never commit secrets, actual user data, passwords, or database dumps. No hard-coded credentials or fake successful integrations. Do not provision production services without approval.

## Development workflow
One issue per feature branch; base staging, PR to staging, release to main after acceptance. Inspect repository before changes; propose small changes and tests. Avoid unnecessary dependencies, microservices, Redis, or public APIs. Use strict TypeScript and server-side validation. Keep dependency versions locked and report any incompatibility. Run lint, typecheck, tests and build when available; report exact commands and outcomes, including skipped checks. Do not claim tests passed unless actually run.

## Setup-only first task
Scaffold Next.js App Router with TypeScript, ESLint, Tailwind CSS, src directory, npm and lockfile. Preserve all docs and this file. Use a minimal Persian RTL landing page, no business modules yet. Verify package versions, Node compatibility and production build; then establish PostgreSQL local connectivity. Prisma/Auth.js integration, migrations and authentication are separate tasks after setup unless explicitly requested. Do not silently replace the agreed architecture. Add CI only after executable scripts are verified.
