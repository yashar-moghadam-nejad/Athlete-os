# Performance baseline

Staging source `5b676e5eec0199445dd29c423ac3794d8bd14021`; V4 benchmark harness used against a production standalone build of that tree. x86-64 Cloud (Xeon Platinum 8573C, cgroup ceiling 2 CPU / 8 GiB), Node 24.22.3, Next.js 16.4.6, PostgreSQL 16.16 in Docker on loopback, Playwright 1.65.2 / Chromium 159, scheduler disabled. The baseline and final used the same local DB and benchmark script against separate application builds.

The synthetic workload inserts 400 days of daily HRV with gaps, 7,300 activities distributed across approximately five years of daily activity, and one 20,000-sample FIT decoded series. Month and year routes use subsets of the same history. Body and competition routes measure empty state in this benchmark; separately seeded HTTP/browser regressions cover populated screens. This benchmark uses synthetic decoded JSON drawn from deterministic formulas, with random identities and test secrets. FIT decoding/replay is exercised independently with small binary fixtures in the worker tests.

Reproduce using [the test setup](../../development/DEVELOPMENT.md) and `node --env-file=.env tests/redesign-performance.test.mjs`. For SQL counts, set `ATHLETE_PERF_QUERY_COUNTS=true` only with a dedicated loopback PostgreSQL instance named `athlete_os_test`. Start that disposable server with `shared_preload_libraries=pg_stat_statements` and create the extension. The harness resets the dedicated instance’s query statistics before each counted request. Timing uses one warmup, then the median of five completed HTTP responses. The harness reports decoded response bytes, SQL statement counts including transaction statements, a grouped activity-type EXPLAIN with buffers, and Chromium time to visible chart and range input for two workloads. Sample ordering and 100-row original paging are assertions. Browser timings are single-run observations with appreciable variance.

## Synthetic index evidence

The grouped query returned four sport types from 7,300 activity rows using the existing `garmin_records_athleteId_dataset_typeKey_date_idx` in both runs. Baseline plan took 2.050 ms, final 1.868 ms. The freshly inserted pages required 7,300 heap visibility checks in both cases. This compares the same candidate SQL plan on both builds, independent of the application change from Prisma-side distinct to SQL grouping. The application now returns only four keys over the DB boundary. Existing date and parent indexes support ordered/history selection, subject to range selectivity and null ordering. No new index was justified. Offset pages and whole FIT JSON transfers remain review points for future production measurements.

## Storage projection

Illustrative capacity scenario, separate from measurements: 300 FIT activities per year, 2 MiB per activity retained (original file, decoded payload and indexed samples combined) plus 0.1 MiB/day for revisions and daily records. Let roughly weekly device changes, very long sessions, row and index overhead, backups, WAL and compression vary independently. Use actual `pg_total_relation_size` on a separately authorized environment to calibrate assumptions.

| Horizon | Activity storage | Daily/archive allocation | Total projected |
|---|---:|---:|---:|
| 3 months | 150 MiB | 9 MiB | 159 MiB |
| 1 year | 600 MiB | 37 MiB | 637 MiB |
| 3 years | 1,800 MiB | 110 MiB | 1,910 MiB |
| 5 years | 3,000 MiB | 183 MiB | 3,183 MiB |
| 10 years | 6,000 MiB | 365 MiB | 6,365 MiB |

Raw revisions and FIT content hashes grow with unique observations. Normalized records grow with unique logical keys. Samples grow with sample count and normalized series. A 20,000-point activity at 300 sessions annually would represent six million original samples per year if every activity were that large. Storage projections never justify reducing the recorded precision or visibility of stored history.
