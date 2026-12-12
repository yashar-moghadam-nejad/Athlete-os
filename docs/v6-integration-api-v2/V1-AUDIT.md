# Integration API V1 compatibility baseline

Baseline: staging commit `84d197d27c5ba3a76ce97b0bfd7235453e3c002b`. The shipped consumer contract is in [OpenAPI](../integrations/openapi-v1.json) and the [V5 guide](../integrations/AI_INTEGRATION.md). All four route files delegate to `src/features/integration/http.ts` in the Node runtime.

| Method and path (under /api/integration/v1) | Behavior |
|---|---|
| GET /status | Version 1.0.0, synthetic/live mode, source, Tehran time zone, read-only and allowed dataset keys. |
| GET /datasets | Scope-filtered definitions. Synthetic count and date bounds are available. Live counts and dates are null. |
| GET /datasets/{dataset} | Scoped field schema, source, operators, groupings, limits and dataset metadata. |
| POST /query | Strict JSON inputs with inclusive date range, projections or aggregations, filters, grouping and limit. Chronological results, matched/total/returned counts, truncation flag, units, freshness and non-null coverage. |

- `registry.ts` defines five datasets: activities, daily_health, recovery, body_composition and competitions. `query.ts` applies typed filters, stable ordering, counts and numeric aggregates before result limiting. Nulls do not satisfy filters. Numeric aggregates skip nulls and round to four decimal places. String filters use case-sensitive equality and inequality. Grouping distinguishes the null group.
- `read.ts` performs athlete-bound SQL projections. Activities exclude children and use the Tehran instant date with provider-day fallback. Daily health and recovery combine bounded source rows by day. Fitness prefers positive precise generic VO₂ max values. Nulls are explicit in projections. Competition names are V1 contract data. Synthetic rows originate exclusively from `synthetic.ts`.
- `credentials.ts` recognizes only the V1 bearer prefix and hashes the secret. Database row locking, owner binding, active role and password state, revocation, expiry, scope checks and recorded Garmin consent apply. Synthetic grants read fixture data. Durable token admission and scope-audited reads run in separate transactions. A failed data transaction cannot refund admission. Operation logs record only coarse events and authorized dataset keys. V1 owner settings issue V1 tokens and revoke credentials under the existing athlete lock.
- Limits: inclusive 90 days, default 20 and maximum 50 rows, 12 fields, eight filters, six aggregates, two grouping fields, 4,096 live source rows, 16 KiB request body, 64 KiB serialized response, 2 s body timer, 60 requests/minute per token, four requests in flight and 240/minute per process. Transactions have 2 s statement timeout, 1 s lock/acquisition limits and 3.5 s execution timeout.
- Errors: 400 invalid query, 401 missing/invalid credential, 403 denied dataset, 404 unknown dataset, 413 request/response/range too large, 429 throttle, 503 internal failure. All handler responses are private/no-store and vary on Authorization. No query-string inputs or pagination.
- Existing regression suites already exercise the synthetic MCP contract, live mode on fictional data, owner isolation, both expiry and revocation, serialization/queries, scope migration and budget failures. Re-run them after V2 changes. Add reverse-token compatibility checks to the V2 HTTP fixture.

[Validation commands and results](VALIDATION.md)
