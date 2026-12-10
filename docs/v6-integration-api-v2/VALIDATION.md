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
