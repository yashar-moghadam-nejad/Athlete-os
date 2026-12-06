# Before and after

See [environment and methodology](PERFORMANCE_BASELINE.md). Route latencies are medians after a warmup. The benchmark includes empty competitions and body states, and 7,300 synthetic entries for activity history. SQL counts include transaction statements. Decoded response sizes were identical for all listed routes.

| Scenario | Staging | V4 | Difference | SQL statements |
|---|---:|---:|---:|---:|
| Login page | 10 ms | 13 ms | +3 ms (+30.0%) | 0 → 0 |
| Dashboard | 39 ms | 40 ms | +1 ms (+2.6%) | 22 → 20 |
| Activity history (year) | 38 ms | 29 ms | −9 ms (−23.7%) | 7 → 6 |
| Activity overview | 16 ms | 16 ms | 0 ms | 6 → 5 |
| Health hub | 17 ms | 19 ms | +2 ms (+11.8%) | 10 → 9 |
| Annual HRV response | 144 ms | 46 ms | −98 ms (−68.1%) | 6 → 5 |
| Body, empty state | 19 ms | 15 ms | −4 ms (−21.1%) | 11 → 9 |
| Competitions, empty state | 23 ms | 16 ms | −7 ms (−30.4%) | 12 → 9 |
| Original FIT sample page | 125 ms | 87 ms | −38 ms (−30.4%) | 7 → 6 |
| Annual HRV chart and input | 517 ms | 345 ms | −172 ms (−33.3%) | — |
| 20,000-sample FIT chart and input | 425 ms | 438 ms | +13 ms (+3.1%) | — |

The annual chart preserved 244 SVG markers and the FIT chart preserved 1,036. All 200 original FIT pages remain available. Full-chart FIT timing varied between baseline runs (386–724 ms), so +13 ms is within run variance. Dashboard, health and login differences are within a few milliseconds. The largest response bodies were annual HRV at 196,505 decoded bytes and the activity history at 83,531. This suite does not partition client JavaScript payload, CPU, peak RSS, Postgres pool behavior, or live worker contention.

## Build and startup

Clean production builds ran sequentially from fresh archives with the same locked dependency tree, Node, Turbopack worker limits and no pre-existing `.next` cache. Startup is child-process spawn to HTTP liveness on loopback, with 25 ms polling. RSS is a single process snapshot after liveness.

| Measurement | Staging | V4 | Difference |
|---|---:|---:|---:|
| Clean build wall time | 19.052 s | 14.844 s | −4.208 s (−22.1%) |
| Build user CPU time | 26.461 s | 22.330 s | −4.131 s (−15.6%) |
| Build system CPU time | 7.275 s | 3.948 s | −3.327 s (−45.7%) |
| Standalone output, rounded | 120 MiB | 120 MiB | 0 MiB at this resolution |
| Startup to first liveness | 495 ms | 450 ms | −45 ms (−9.1%) |
| RSS after liveness | 80,496 KiB | 80,996 KiB | +500 KiB (+0.6%) |
| Docker image footprint | Local disk exhaustion | 331,636,876 bytes (CI) | No paired image measurement |

These are single build/start runs; clean build size stayed comparable, and timing alone does not establish a sustained improvement. Docker's local VFS build failed with `ENOSPC` on the 8 GiB overlay. GitHub Actions built the staging image in 103.387 s and exercised runtime and operator steps on disposable CI infrastructure. [CI measurement](https://github.com/yashar-moghadam-nejad/Athlete-os/actions/runs/47558867598). Darkube CPU, memory, image footprint, worker contention and hosted performance remain unverified.
