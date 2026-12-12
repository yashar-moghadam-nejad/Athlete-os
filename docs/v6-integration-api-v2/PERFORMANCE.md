# Synthetic performance evidence

The benchmark seeds 818,351 fictional Samples in an isolated PostgreSQL 16 test database. Large opaque series with 301,781 and 276,596 rows are present but never read by the consumer. It pages through the first 20,000 rows of the registered FIT record series, projecting heart rate, power and relative elapsed time. The fixture also adds 3,501 out-of-range activity records to the same athlete. No production service or data is involved.

| Check | Local result |
|---|---:|
| FIT page plan at ordinal 100,000 | Primary-key index scan, 0.467 ms execution, 53 shared blocks read |
| Activity record page plan | Index-only scan on the athlete/dataset/date/source-key index, 0.025 ms execution, 3 shared blocks hit |
| HTTP rows and pages | 20,000 readings, 25 pages of 800, uninterrupted ordinals |
| HTTP cumulative elapsed time | 425 ms |
| HTTP p95 page latency | 29 ms |
| Largest HTTP response | 74,177 bytes |
| Peak sampled web RSS during HTTP paging | 144,764 KiB |

Local Node 24 was pinned to one logical CPU and the V8 old-space cap was 512 MiB. PostgreSQL ran separately on loopback. These are warm local results, not measurements under a 0.5-vCPU cgroup or a hard container memory cap. The Setup validation workflow defines a distinct run with a 0.5-vCPU application quota and a 999,997,440-byte memory limit (swap excluded). CI records the cgroup memory peak and OOM state. PostgreSQL remains a separate service. Concurrent production sync behavior and production response distributions remain unmeasured.

Reproduce with a migrated, isolated database named `athlete_os_test` at loopback and an application listening on port 3000 against the same disposable database with live-mode fixture authorization enabled. Run `node tests/integration-v2-performance.mjs` with the disposable owner connection. No real Garmin credentials are required.

## Capped hosted result

[Setup validation run 48936466313](https://github.com/yashar-moghadam-nejad/Athlete-os/actions/runs/48936466313) ran revision `1852d28f9e9b50caad6f5df1a89d8f8758a8619a` with 0.5 vCPU and 999,997,440 bytes of application-container memory. All workflow steps passed. PostgreSQL was a separate disposable service.

| Check | Capped result |
|---|---:|
| FIT page plan | Primary-key index scan, 0.572 ms, 64 shared blocks read |
| Activity record page plan | Scope/date/key index-only scan, 0.027 ms, 4 shared blocks hit |
| HTTP volume | 20,000 readings, 25 pages of 800 |
| Total HTTP page time | 611 ms |
| HTTP p95 page latency | 74 ms |
| Largest HTTP response | 74,177 bytes |
| Peak cgroup memory | 115,081,216 bytes (109.75 MiB) |
| OOM | None |

The benchmark uses a serial synthetic consumer. It establishes performance for the measured workload. Real production sync contention and stored payload distributions remain unmeasured.
