# V4 technical debt

Priority reflects current scope and available verification. P0 is an immediate compromise or serious data loss; none confirmed during source review.

| Priority | Evidence and impact | Security / performance / maintenance | Effort and change risk | Disposition |
|---|---|---|---|---|
| P1 | `activities.tsx` and `wellness.tsx` accept naked athlete IDs and default raw access to true. Existing routes supply the right parameters, but a new entry point can omit the privacy flag. | High privacy consequence on incorrect reuse; high coupling. No confirmed disclosure on current routes. | Medium / medium | Require resolved scope at service and presentation boundaries. |
| P1 | Docker operator stage copies athlete and coach provisioner, but excludes both `provision-viewer.mjs` and its identity helper. There is no operator-image command for Viewer provisioning. | Operator availability and maintenance; no new privileges. | Small / low | Package both files and verify disposable operator workflow. |
| P2 | FIT sample table maps, formats and sorts the entire series before slicing 100 rows; charts format timestamps before visual sampling. | CPU and allocation on large sessions; original data unaffected. | Medium / low | Preserve source ordering, gaps and all pages. Measure existing synthetic browser fixture. |
| P2 | `pointsByDay` constructs Intl formatter for every date. | Annual chart CPU and allocation. | Small / low | Reuse formatter with identical options. |
| P2 | Activity type options use Prisma `distinct` without `nativeDistinct`; deduplication can occur in the client. Dashboard reads all races to find one goal. | PostgreSQL result materialization and repeated data transfer. | Small / low | Database group-by; narrow featured goal and summary reads. |
| P2 | Layout, page and service may repeat active-user lookups during one RSC render. Shared read helper performs a grant check before the service checks it again under lock. | Query duplication; revalidation at transaction boundary is intentional. | Small / low | Cache identity per React request, keep uncached transactional rechecks. |
| P2 | Retired planner references, stale README and scaffold-only AGENTS section disagree with V3. | New maintenance work can follow superseded instructions. | Small / low | Establish current scope and preserve historical sources. |
| P3 | Deep offsets and decoded FIT JSON still grow with history; race and body management views retain full histories. | Long-term processing and storage risk. | Medium–large / medium | Measure first. Preserve existing pagination and complete history. |
| P3 | JWT logout clears the client cookie; version increments invalidate tokens on password reset/change. Global login throttle can deny legitimate logins under load. | Residual stolen-token and availability risks. | Medium / behavior change | Keep V3 session/throttle policy; future auth decision needs threat model and ingress details. |
| P3 | eslint-config-next transitive plugin peer ranges exclude installed ESLint major. | Install warnings; reproducible with npm ci. | Small / compatibility | Track compatibility; keep versions if lint and audit pass. |
