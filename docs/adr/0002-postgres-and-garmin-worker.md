# ADR 0002 — PostgreSQL storage and bounded reads

**Context and problem.** One worker and web process share the deployment. FIT archives, decoded payloads and samples grow at different rates; list/type lookup and FIT UI processing add avoidable work.

**Options.** Introduce separate storage/worker infrastructure, add indexes upfront, or preserve the storage and operate on narrower query results and fewer formatted points.

**Decision and rationale.** Keep the fenced worker, existing scheduler and PostgreSQL. Group activity types in SQL, select narrow display fields, and format timestamps after visualization sampling or table paging. The activity type index already covers the query. No schema change is justified by current synthetic evidence.

**Trade-offs.** Deep activity offsets and complete decoded FIT payload reads still cost more as history grows. The image retains locked operator dependencies for Prisma migrations and one-off commands. The web and worker still share CPU, memory and DB capacity.

**Migration and validation.** Keep migrations immutable. Compare local request and browser metrics, inspect the PostgreSQL plan, retain original 100-row sample paging, run worker replay/lease/fence tests and verify staging operator scripts. Use fresh measurements before considering additional infrastructure.
