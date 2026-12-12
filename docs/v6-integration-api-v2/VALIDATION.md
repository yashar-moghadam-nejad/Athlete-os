# Validation evidence

| Check | Result |
|---|---|
| GitHub `git ls-remote` and fresh staging clone | Base `84d197d27c5ba3a76ce97b0bfd7235453e3c002b`. Requested feature ref initially absent. |
| GitHub issue and PR lookup | Matching open #81. Closed #82 uses a different head. No exact PR existed at bootstrap. |
| Toolchain | Node 24.22.3, npm 11.21.3. Repository uses package-lock and Node 24. Local gh has no authenticated account. |
| CP-00 remote | Feature bootstrap commit `e0a4239ae9545f0eb52433e80c4daec59d50646e` verified through GitHub ref and fetch. [Draft PR #85](https://github.com/yashar-moghadam-nejad/Athlete-os/pull/85) targets staging and references issue #81. |
| `npm ci`, `npm run db:generate`, `npm run build` | Passed on the baseline. npm emitted existing dependency peer/install-script warnings. |
| `node --test tests/integration-query.test.mjs tests/garmin.test.mjs` | 13 passed, 0 failed or skipped on baseline. |
| `npm run db:migrate` and `node --test tests/integration-migration.test.mjs` | 10 migrations applied on temporary loopback PostgreSQL 16.16. Migration test 1 passed. Role assertions require CI runtime roles and were conditional in this baseline. |
| `node tests/integration-http.test.mjs` | Passed against the baseline production build, temporary loopback PostgreSQL and fictional credentials/data. |
| CP-02 source and installed SDK | Reviewed adapter, worker, Garmin activity/wellness reads, Prisma models and migrations, race/body schemas and pinned FIT decoder/profile. Direct profile lookup verified all 16 listed numeric IDs absent. Reported field totals alone do not reconcile exact paths. |
| CP-04/05.1 `node --test tests/integration-query.test.mjs`, `npm run typecheck` | 9 tests passed, including registry fingerprints, V1 queries, continuation scope, typed allowlist, density and null semantics. Typecheck passed. SQL access paths and performance remain unverified. |
| CP-06.1 `node --test tests/integration-query.test.mjs` | 10 passed. Official SDK encoded/decoded a fictional FIT file with two sessions; verified separate ordinal, first lap index, null value column and geographic field exclusion. This does not verify production binary decode. |
| CP-07.1 `node --test tests/integration-query.test.mjs tests/garmin.test.mjs` | 20 passed. Metadata-only sleep, target date and nap gaps preserve semantics through provider adapter. |
| CP-06–08 production build plus PostgreSQL 16.16 on loopback | Fresh `npm run db:migrate` applied 12 migrations. Loaded unprivileged runtime grants from the repository. Ran HTTP with the web role and fixture setup with the isolated DB owner. |
| `node tests/integration-v2-http.test.mjs` | Passed V2 fixture in synthetic and live credential modes (temporary PostgreSQL, never real data): all seven endpoints, cross-version and cross-athlete isolation, multi-session SDK FIT, cursor/ordinals, relative time, privacy, separate heart/HRV, future-date denial, worker-compatible sleep repair and repeat safety. |
| `node tests/integration-http.test.mjs` | Existing V1 end-to-end regression passed against the V2 application build. |
| `node --test tests/integration-migration.test.mjs tests/garmin-db.test.mjs` | 4 passed using the isolated DB and worker role. |
| CP-09 hardened build and disposable database run | Production build succeeded following a TypeScript registry typing correction. V1 and V2 HTTP passed with runtime grants. The V2 suite confirmed heavy admission, independent lightweight admission, streaming timeout and aborted request slot recovery. Four migration and ingest database tests passed, including upgrade preservation of V1 scopes, V2/Garmin scope discrimination and rejection of mixed versions. |
| CP-05 and CP-10.1 `node tests/integration-v2-performance.mjs` | Passed on PostgreSQL 16 and one logical web CPU. Indexed representative plans. 818,351 synthetic samples seeded, 20,000 HTTP samples read, p95 29 ms, largest response 74,177 bytes. [Performance evidence](PERFORMANCE.md). |
| CP-10 local lint, type generation/check and focused unit regression | Passed `npm run lint`, `npm run typecheck` and 37 body, date, Garmin, V1/V2 integration-query and analytics tests. The isolated V2 HTTP fixture also passed with live activation disabled. |
| CP-10.2 first hosted attempt at `3e50eac` | [Setup validation](https://github.com/yashar-moghadam-nejad/Athlete-os/actions/runs/48936158194) passed lint, typecheck, application build, database and unit tests on the runner. Docker typecheck failed with TS2307 because the build context excludes docs. Moved the runtime coverage snapshot into source. Exact-cap workload was skipped in this attempt. [Dependency security audit](https://github.com/yashar-moghadam-nejad/Athlete-os/actions/runs/48936158131) passed. |
