# Handoff

- CP-00 and CP-01 passed. [Issue #81](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/81) and [draft PR #85](https://github.com/yashar-moghadam-nejad/Athlete-os/pull/85).
- Verified staging base `84d197d27c5ba3a76ce97b0bfd7235453e3c002b`. Previous verified checkpoint `e0a4239ae9545f0eb52433e80c4daec59d50646e`.
- CP-02 next action: record producer and schema inventory, FIT parser behavior, source-coverage limits and historical sleep discrepancy. No production reads.
- Read [SPEC](SPEC.md), [ledger](CHECKPOINTS.md), [V1 audit](V1-AUDIT.md) and [validation](VALIDATION.md).

- CP-02 passed for source inventory and discrepancy identification. Next is CP-03 architecture. [Source reconciliation](SOURCES.md) identifies unavailable production shape evidence. Previous checkpoint verified at `a3ec950fb5e6f98762eb2ca85af78d5b04b0f8d3`.

- CP-03 architecture committed. CP-04.1 next: classify pinned FIT profile, Prisma storage fields and body measurement inputs, then implement the typed Garmin projections and reviewable drift inventory. Previous verified checkpoint `5d75fabf7b34965a068e6d5fcc3ac1900010f273`.

- CP-04.1 reviewed installed SDK, body and relational fields. CP-04.2 added public Swagger field path/type inventory, projections and CI coverage guard. Production manifest is still missing, so the complete coverage gate stays BLOCKED. Implement only allowlisted, reviewable reads. Next CP-05 query/cursor/resource primitives. Previous verified checkpoint `db40b7a5a09dfa93d8a138125fa2f5418ed55403`.

- CP-05.1 implemented validated request contracts, projection and summary budgets, opaque references, keyset record reads and additive indexes. CP-05.2 needs SQL verification against isolated PostgreSQL after connecting the V2 endpoints. Next CP-06 indexed FIT links and samples with synthetic multi-session fixture. Previous registry checkpoint verified at `e2e6349a2121eb139e2dee83b51b9092a3886eba`.

- CP-06.1 adds athlete/activity/link-indexed file and series reads and verifies the SDK with two fictional sessions. CP-06.2 needs PostgreSQL/HTTP evidence. Next CP-07 separate daily sleep context, bounded repair and heart/HRV checks. Previous verified checkpoint `a2a4c1fa9a4d5c986d6e8551ee09d41920182e6b`.

- CP-07.1 adds fenced sleep context, source-date validation, nap normalization and seven-day operator recovery. No historical repair run. Next CP-08 versioned credential authorization and all V2 route contracts. Previous verified checkpoint `bdd2c8cd7abd0eaadf07f328e9c0b6a4e341faf8`.

- CP-06 through CP-08 have isolated V2 HTTP and worker evidence. CP-09 next: append concurrency, timeout and migration upgrade fixtures, tighten default-deny field activation, and verify response/privacy budgets. CP-05 still needs measured query plans. Previous verified checkpoint `f1fcbb6293abca63c790a556d7b108f561731a16`.

- CP-09 passed in a disposable database. CP-10.1 next: run controlled FIT throughput and index-plan checks with 818,351 synthetic rows and evaluate a capped CI job. CP-04 remains blocked on production path/type evidence. Previous verified checkpoint `6d8a48da7bad4a0364dcdf3bcc85025265a80151`.

- CP-05 passed on isolated PostgreSQL plans and HTTP checks. CP-10.1 local benchmark passed. CP-10.2 next: verify the exact-limit hosted CI run and document any blocked validation. Prepare MCP contract and final requirement traceability. Previous verified checkpoint `3589ee0fbf0ef6b65c330ec6c352b64efa19ee91`.

- CP-10.2 first hosted run identified a missing Docker build input. The reviewed coverage snapshot now lives next to the V2 runtime. Next verify the new hosted run through the capped benchmark. Previous verified checkpoint `3e50eacede751f9baf9bc1839461a29879334a3f`.

- CP-11 requirement traceability, release assessment and MCP contract are available. Tracked build-context check at `82d0d05cff93998b36b28c7d49fdc02622b6a9c4` identified that a Git ignore rule masked the coverage route. Corrected the rule and tracked all seven paths. Verify CI on this commit, capture capped workload results, and update the draft PR and ledger.
