# ADR 0001 — Authorized read services in the modular monolith

**Context and problem.** V3 renders its approved UI from local PostgreSQL. Garmin readers coupled page rendering to Prisma and accepted raw access by default. A future adapter needs reusable, explicit authorization.

**Options.** Keep queries in components, relocate the whole application into new layers, or extract feature-local readers and retain the existing entry points.

**Decision and rationale.** Use feature-local server readers. Scope comes from the authenticated actor and a resolved grant, with no default raw capability. Use typed projections for summaries and feature-local domain functions. Keep scoped transaction locks for mutations and in-transaction membership checks. Depend on application services from views, and use no internal HTTP hop.

**Trade-offs.** Some internal render contracts still carry provider JSON and require an independently reviewed projection for external use. React caches identity and analytics access during a server render, so an already-running response uses its request's authorization snapshot. Subsequent requests resolve fresh state.

**Migration and validation.** Replace existing call sites without changing URLs or schema. Compare baseline and final browser fixtures. Exercise Viewer/Coach grants, revocation, unauthorized mutations, owner-only raw/FIT/GPS and cross-athlete requests.
