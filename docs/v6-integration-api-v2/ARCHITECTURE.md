# Integration API V2 architecture

## Contract

All paths below are under `/api/integration/v2`. HTTPS bearer authentication, versioned grants, scope-limited discovery, no-store responses, typed inputs and sanitized error codes apply throughout.

| Operation | Inputs | Outputs |
|---|---|---|
| GET /status | None | API version, source mode, granted datasets, limits and Tehran calendar reference. |
| GET /datasets | None | Scoped datasets and series families. |
| GET /datasets/{dataset} | Registered dataset key | Fields, units, provenance, nullability, ordering and capabilities. |
| GET /coverage | None | Scoped field denominators and availability policy. No runtime whole-history count. |
| POST /query | Dataset, inclusive start/end dates, explicitly selected public fields or aggregations, optional typed filters, cursor and limit. | Ordered projected values, missing fields, record status, metadata, continuation and coverage. |
| POST /series | Dataset, registered series, source day or opaque activity/file reference, selected fields, cursor and limit. | Original ordinal and approved scalar attributes, bounded continuation and source status. |
| GET /catalog | Opaque optional cursor | Provider type and parent codes with family derived using the same classification as the worker. |

Record ordering uses provider calendar date and a private stable tie-breaker within the bound athlete and dataset. Sample ordering uses the indexed ordinal within one source and series. Projected data never include database UUIDs, FIT file hashes, provider activity IDs or caller-defined JSON paths. Opaque authenticated references bind to athlete and entity kind. Cursors additionally bind to the normalized query and expire. A continuation is a position, not a consistent snapshot across synchronizations.

Projection differentiates explicit JSON null, an absent property, and numeric zero. Typed-invalid values remain missing. Coverage describes the scanned/published slice. Unavailable and excluded fields are reported by the registry and cannot be selected. Dates without rows are not fabricated. Closed activity/daily data dates cannot extend past today. Today is provisional. Race plans and next-day sleep recommendations are labeled separately from completed measurements.

Typed AND filters are applied to a bounded candidate page. An empty result can have a continuation while unscanned candidates remain. Aggregates read a bounded candidate set and fail with a density error if the range exceeds the cap. Numeric statistics operate on finite measurements. Counts distinguish matching rows and non-null field values. Pagination and aggregation are distinct. The only supported sorts are documented keyset orders. Query complexity limits apply before projected reads.

## Security and operations

Use a distinct V2 token namespace and version-bound scopes. Keep the existing owner credential issuance, expiry/revocation, Garmin consent, row locking, hashing, durable rate accounting and redacted audit model. V1 continues to use its original scopes and budget. V2 live mode additionally requires operator activation, authority to export provider data and an owner-created live V2 credential. Synthetic data do not read athlete analytics.

The existing web Prisma pool runs one query at a time per V2 request. Allow at most one heavy and two metadata operations per web process. Charge a persistent 30/minute credential budget, including invalid authenticated requests. Bound unknown-token attempts separately. Use SQL statement and lock deadlines and a 5 s absolute request budget. Browser disconnection stops further work; an in-progress SQL statement is bounded by the local timeout and release requires settlement. Request bodies are streamed with byte/time limits. Projection and serialization are bounded before response. Cursors advance only through assessed rows.

The application should never access archives or decode FIT on the request path. FIT linkage is an exact athlete/activity/source constraint against indexed file links and scoped canonical records. SQL projects only named typed scalars. Omit absolute FIT location and time traces, course data, GPS/position/heading and other identifiers. A FIT session ordinal identifies an observed session within a file. Expose explicit segment metadata when available and avoid assigning mixed-sport records to child activities without evidence.

The planned migration adds V2 versioning and keyset indexes while preserving existing rows and grants. Recovered sleep context uses a separate Garmin dataset and does not change established sleep records. Historical recovery is an opt-in operator action using bounded indexed archive lookups, with dry-run and repeat-safe writes. No real-data operations occur as part of this PR.
