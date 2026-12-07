# Current architecture

```mermaid
flowchart LR
  Browser["Persian RTL Web / PWA"] --> Web["Next.js routes, RSC and actions"]
  Web --> Identity["Auth.js + database-backed session"]
  Identity --> Policy["Athlete scope and role grants"]
  Policy --> Reads["Garmin analytics reads / race & body services"]
  Policy --> Write["Validated, scoped commands"]
  Reads --> Metrics["Metric and calendar logic"]
  Reads --> DB[(PostgreSQL / Prisma)]
  Write --> DB
  Garmin["Official Garmin Personal API"] --> Worker["Worker and provider adapters"]
  Worker --> DB
```

| Path | Responsibility |
|---|---|
| `src/app` | Routes, layouts, Auth.js/health/readiness endpoints, redirects, request validation, and server actions. |
| `src/components` | Shared components, forms, range controls, chart interaction, and PWA behavior. |
| `src/features/garmin` | Authorized read services, rendering, metric definitions, provider adapter, worker, sync settings and status. |
| `src/features/body`, `races`, `settings`, `workspace` | Athlete-scoped services and their presentation; workspace composes feature read results. |
| `src/lib` | DB client, session, scoped transactions, calendar, input constraints. |
| `scripts`, `prisma`, `tests` | Operator and supervisor entry points, schema/migrations, validation and synthetic workloads. |

The one-application Darkube deployment uses a single image with web and Garmin scheduler under separate process UIDs and allowlisted environments. Both remain part of the same modular monolith and share the persistence contracts for jobs, leases, cursors and history. Separate containers provide a process boundary while retaining the existing scheduler. An environment filter inside the old supervisor would still leave both workloads inside one container with a common identity. Deployment now includes an independent worker lifecycle and one-shot operator tooling. [Runtime setup](../operations/DEPLOYMENT.md)

Views call services locally. Authorization derives the athlete ID from the current authenticated actor and explicit grants. Mutation scope rechecks membership and session version in the athlete transaction. Internal reader results may still hold provider JSON for owner-only display. Design an explicit, minimal data contract before any external use.

New modules should keep input parsing near the boundary and domain calculations free of presentation dependencies. Reuse an existing scope and date-range resolver, define the fields the operation returns, and add cross-athlete and missing-data tests. Start from the existing feature directories. See [decisions](../archive/architecture-v4/ARCHITECTURE_DECISIONS.md), [data](DATA_MODEL.md), [security](../security/SECURITY_MODEL.md), and [MCP readiness](../integrations/MCP_READINESS.md).

## V5 analytical integration

The existing Sites-hosted MCP bridge calls the versioned HTTPS integration routes in the web process. Dedicated integration credentials resolve an athlete and explicit scopes independently of Auth.js. A small registry validates structured queries, bounded SQL projects only permitted scalar fields, and the query engine filters and aggregates before limiting. Synthetic credentials bypass athlete-record reads entirely. No additional application, scheduler, public database access or MCP server is introduced. [Architecture and contract](../integrations/AI_INTEGRATION.md).

## V6 analytical API (audit checkpoint)

See [V6 audit and proposed contract](../integrations/v6/AUDIT.md). V5 runtime remains unchanged. New scopes and projections must be explicitly classified and authorized; coverage governance is part of every domain-data PR. This is not a completed V6 release.
