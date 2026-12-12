# Field coverage matrix

Source denominators include structural paths. Record and series projections are separate counts, and normalized aliases can share source paths. The executable field-level matrix is `node scripts/integration-v2-coverage.mjs --matrix`. Runtime field definitions, types and units are in `fields.ts` and `series-fields.ts`. Unverified fields are quarantined. The races denominator includes 20 columns and three Prisma relation fields. File-reference discovery has two additional response fields outside the series measurement counts.

| Source | Paths | Exposed | Derived | Alias | Internal | Private | Unverified | Unavailable | Record projections | Series projections |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| activity | 375 | 95 | 0 | 5 | 16 | 73 | 186 | 0 | 103 | 0 |
| detail | 612 | 98 | 0 | 1 | 31 | 46 | 436 | 0 | 103 | 2 |
| catalog | 4 | 1 | 0 | 0 | 0 | 2 | 1 | 0 | 3 | 0 |
| health | 119 | 34 | 0 | 0 | 5 | 9 | 69 | 2 | 35 | 0 |
| heart | 34 | 4 | 0 | 0 | 11 | 7 | 12 | 0 | 5 | 2 |
| hrv | 27 | 7 | 0 | 0 | 4 | 5 | 11 | 0 | 8 | 2 |
| fitness | 5 | 2 | 0 | 1 | 0 | 0 | 2 | 0 | 5 | 0 |
| sleep | 140 | 17 | 0 | 0 | 6 | 13 | 104 | 0 | 18 | 0 |
| sleep_context | 24 | 21 | 0 | 0 | 0 | 0 | 2 | 1 | 22 | 2 |
| fit | 2392 | 332 | 0 | 0 | 14 | 444 | 1601 | 1 | 0 | 333 |
| body | 171 | 159 | 0 | 0 | 0 | 12 | 0 | 0 | 161 | 0 |
| races | 23 | 0 | 8 | 0 | 6 | 9 | 0 | 0 | 8 | 0 |
| relational | 61 | 0 | 12 | 0 | 28 | 21 | 0 | 0 | 0 | 0 |
| **Total** | **3987** | **770** | **20** | **7** | **121** | **641** | **2424** | **4** | **471** | **341** |

The Garmin Connect Personal API OpenAPI 1.0.0 path/type snapshot comes from the official [Swagger page](https://developer.garmin.com/gc-developer-program/personal/swagger-docs/). The snapshot covers eight response DTO roots used by the current worker. Known parser paths, source fields and FIT SDK 21.223.0 are tracked separately. Source hashes in `src/features/integration/v2/coverage-baseline.json` enforce an explicit CI review when schema or producers change.

For a future trusted local observation, feed a single synthetic or operator-local JSON envelope to `node scripts/integration-v2-observe-shape.mjs`. Its output contains only known keys and keyed fingerprints/type names for unknown paths. Use a retained operator-local random key if you need to correlate unknown paths across runs. Exit code 2 reports unknown paths and requires review. This tool performs no database connection. Preserve any underlying provider data inside the trusted environment.

The matrix incorporates 539 additional observed historical paths as withheld decisions. These are additions to the source denominator, with 419 other historical paths already present. The [production inventory runbook](PRODUCTION-INVENTORY.md) explains how to collect the current field/type inventory and reconcile it separately. The historical aggregates in SPEC.md and PR #82 remain dated evidence.
