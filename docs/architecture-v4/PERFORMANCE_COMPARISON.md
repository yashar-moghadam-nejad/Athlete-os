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
