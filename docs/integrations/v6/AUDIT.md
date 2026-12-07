# V6 audit checkpoint — incomplete; do not merge

Base: `f3337b283d37275413b2ec7fcb071b6d483d1bf3`. Source inventory, not production measurements or a completed V6 release.

| Inventory | Count |
|---|---:|
| Prisma models | 19 |
| Prisma fields including relations | 202 |
| Registered manual body JSON fields | 171 |
| Identified Garmin registry/sample candidates | 139 |
| V5 datasets | 5 |
| V5 dataset-field pairs | 25 |
| New callable V6 datasets / fields | 0 / 0 |
| Internal body projection fields (not callable) | 161 |

[Machine-readable inventory](domain-inventory.json) contains preliminary source mappings, privacy classes and pending/excluded decisions. Not a complete V6 dictionary.

## Gaps
| Area | Source and UI evidence | V5 gap |
|---|---|---|
| Activity | Canonical activity and detail summaryDTO; UI merges details, top-level history, sport-specific metrics | No child relationship, calories, timing detail, power, cadence, elevation, training load or dynamics |
| Daily health | health/heart registries, descriptor-normalized HR samples | No stress durations, respiration or complete HR summaries/samples |
| Sleep/HRV | Sleep/HRV registries; nap and HRV samples | No stages, scores, baseline, status, naps, respiration or SpO2; V5 collapses source records to dates |
| Fitness | generic/cycling fitness and activity threshold observations | Generic VO2 only |
| FIT/activity details | FIT charts, laps, sets, zones; raw owner-only UI | No normalized detail/time-series endpoint; raw bytes and coordinates denied |
| Body | Registered paper fields, calculated FFM, multiple tests/day | Date plus weight/PBF/SMM only |
| Competitions | Race model | Date/name/sport/distance/status only |
| Catalog | Garmin catalog key/parent | No discoverable sport hierarchy |
| Nutrition/blood | No standalone persisted module in current schema | Out of scope |
| Infrastructure | Accounts, assignments, sessions, sync jobs, credentials, raw archives and access/security events | Remain denied |

## Proposed architecture
Keep /api/integration/v1 immutable. Introduce /api/integration/v2 using explicit reviewed registry, stable field IDs, types, units, provenance, null behavior, calculation and permitted operations. New scopes version-distinct; never widen V5 grants. Reuse authorization, revocation and shared admission/rate limits. Use authored projection descriptors with parameterized values and server-bound athlete identity. For samples, select scalar attributes from indexed GarminSample, not whole FIT JSON. Choose one reviewed FIT revision; bind cursor to revision, query and deterministic ordinal. Separate workout totals from child/leg records and activity calories from daily totals. Preserve multiple sleep/body measurements and distinct measurement/observation timestamps.

## Provider and privacy
Official [Personal API FAQ](https://developer.garmin.com/gc-developer-program/personal/personal-faq/) and [key issuance](https://developer.garmin.com/gc-developer-program/personal/personal-api/) describe personal use; actual accepted terms and destination processing/retention rights must be reviewed by owner. Ingestion authorization is not proof of permission to transfer to ChatGPT. Keep new live scopes disabled. Raw FIT/archive, arbitrary JSON, precise GPS denied in checkpoint. Normalization does not remove provider restrictions.

## Governance
After npm ci and npm run db:generate, run node scripts/validate-api-coverage.mjs and node --test tests/api-coverage.test.mjs. The validator compares Prisma DMMF models/fields, body JSON registrations, Garmin metric registries, V5 registry and per-dataset OpenAPI enums, and fingerprints reviewed FIT/adapters source. It does NOT detect arbitrary provider drift or prove V6 projection coverage. --release deliberately fails until V6 implementation exists. The proposed Setup validation / API coverage governance job runs the drift check, mutation tests and the deliberately failing release gate. Its actual run is not yet verified.

## Release blockers
- Complete migration and service audit, FIT session/length/event/developer fields, provider semantics and units.
- Implement complete dictionary, V2 discovery, projections, authorization, bounded queries, cursor, OpenAPI and coverage gate.
- Add functional/security/regression and 20,000-sample performance tests. No local clone/build available; no tests claimed.
- No new API permissions, migrations, deployment or external MCP changes.

## Deployment and rollback
Do not deploy as V6. Existing V5 runtime unchanged. No schema changes. Revert audit/governance commit only if necessary; preserve historical migrations and Garmin data. A later complete V6 must keep V5 base URL, then migrate a separately approved synthetic bridge configuration.

## Internal body projection checkpoint
`src/features/integration/v2/body-projection.ts` implements a fixed allowlist of 160 registered numeric, enumerated and date fields plus calculated FFM. Units are explicit, missing/invalid values are null, and numeric precision and zero are preserved. Unknown keys, free text, identifiers, raw JSON and duplicate or oversized field requests are denied. `v2:body_composition:read` is a proposed version-distinct scope constant only; it is not issued or authorized by this change. Eleven registered text fields remain excluded or pending individual review, and all eligible fields remain pending in the inventory until authenticated runtime projections and OpenAPI are verified. No routes, database access, live scopes or credentials changed. CI runs `node --test tests/api-coverage.test.mjs tests/v6-body-projection.test.mjs`; the release gate remains intentionally failing. Local full-repository verification is unavailable due to DNS; consult the actual CI run for test results.
