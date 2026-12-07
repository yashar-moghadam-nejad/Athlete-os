# V6 API v2 — runtime preview (not release ready)
Base path: `/api/integration/v2`. V5 `/api/integration/v1` is unchanged. Use HTTPS and `Authorization: Bearer aos_v2_…`; owner-created, expiring, revocable keys; no cookies, no token in URL. V1 keys cannot authenticate to V2. Scope syntax `v2:<dataset>:read`; no automatic grant expansion. Provider-backed datasets are synthetic-only; manual live scopes require explicit owner consent and are not activated by this PR.
 
| Method | Path | Purpose |
|---|---|---|
| GET | /status | Connection and permitted datasets |
| GET | /datasets | Scope-filtered dataset discovery |
| GET | /datasets/{dataset} | Typed field dictionary, units, operations |
| POST | /query | Date-bounded projection, filters, aggregation, pagination, coverage and freshness |
 
Datasets: `body_composition`, `competitions`, `activities`, `activity_details`, `daily_health`, `sleep`, `hrv`, `fitness`, `heart_summary`, `heart_samples`, `hrv_samples`, `sleep_naps`, `activity_splits`, `fit_zone_summary`, `fit_zones`, `fit_activity`, `fit_sessions`, `fit_sessions_arrays`, `fit_laps`, `fit_laps_arrays`, `fit_lengths`, `fit_lengths_arrays`, `fit_samples`, `fit_samples_arrays`, `fit_events`, `fit_sets`, `fit_sets_arrays`, `fit_jumps`, `fit_splits`, `fit_splits_arrays`, `fit_split_summaries`, `fit_split_summari_arrays`, `fit_climbs`, `fit_totals`, `fit_weight`, `fit_blood_pressure`, `fit_monitoring`, `fit_monitoring_arrays`, `fit_monitoring_hr`, `fit_spo2`, `fit_hr`, `fit_hr_arrays`, `fit_stress`, `fit_max_met`, `fit_body_battery`, `fit_body_battery_arrays`, `fit_steps`, `fit_steps_arrays`, `fit_hsa_spo2`, `fit_hsa_spo2_arrays`, `fit_hsa_stress`, `fit_hsa_stress_arrays`, `fit_hsa_respiration`, `fit_hsa_respirati_arrays`, `fit_hsa_heart`, `fit_hsa_heart_arrays`, `fit_wrist_temperature`, `fit_wrist_tempera_arrays`, `fit_sleep_level`, `fit_dive_summary`, `fit_hrv_arrays`, `fit_beat_intervals`, `fit_beat_interval_arrays`, `fit_hrv_status`, `fit_hrv_values`, `fit_respiration`, `fit_sleep_assessment`, `fit_sleep_disruption`, `fit_sleep_severity`, `fit_nap_events`, `fit_skin_temp`, `fit_zone_targets`, `fit_sport`, `fit_hr_zones`, `fit_speed_zones`, `fit_cadence_zones`, `fit_power_zones`, `fit_met_zones`, `fit_training_targets`, `fit_dive_gas`, `fit_goals`, `fit_weather`, `fit_weather_alerts`, `fit_gyro`, `fit_gyro_arrays`, `fit_acceleration`, `fit_acceleration_arrays`, `fit_magnetic`, `fit_magnetic_arrays`, `fit_barometer`, `fit_barometer_arrays`, `fit_segment_laps`, `fit_segment_laps_arrays`, `fit_workouts`, `fit_workout_sessions`, `fit_workout_steps`, `fit_exercise_codes`, `fit_schedule`, `fit_monitoring_info`, `fit_monitoring_in_arrays`, `fit_hsa_events`, `fit_hsa_acceleration`, `fit_hsa_accelerat_arrays`, `fit_hsa_gyro`, `fit_hsa_gyro_arrays`, `fit_accel_features`, `fit_raw_bbi`, `fit_raw_bbi_arrays`, `fit_shot_summary`, `fit_shot_samples`, `fit_tank_updates`, `fit_tank_summary`, `sport_catalog`. See [OpenAPI v2](../openapi-v2.json) and [full standard FIT profile inventory](fit-profile-inventory.json).
 
Query example (synthetic only):
 
```json
{"dataset":"fit_samples","start_date":"2026-12-01","end_date":"2026-12-01","fields":["ordinal","heartRate"],"limit":100}
```
 
Use the returned `next_cursor` in the same query; changed query/results invalidate it. Maximum 90 days inclusive, 32 fields, 8 filters, 6 aggregates, 2 group keys, 100 rows per page, 20,000 in-memory scan, 64 KiB response. If fields omitted first 32 are selected. Date-only values preserve source dates; timestamps are UTC. Missing values are null, not zero. Synthetic fixtures are illustrative, not provider payloads. Scope restrictions are enforced in the application and additive migration `202612070002_integration_v2_scopes`; no schema changes to Prisma models, no new infrastructure. Do not apply to production until separate approval. Rollback application first; retain additive constraints unless a separately reviewed migration removes them after V2 keys are revoked.
 
## Still blocked
Provider-source reader is implemented for disposable PostgreSQL validation, including indexed scalar FIT reads and deterministic latest decoded revision. It is not callable by live API credentials. The pinned standard FIT inventory has 1140 mapped fields and 616 documented exclusions. All remaining standard fields have received a decision; expanded DB field tests must pass. Provider JSON inventory and real normalization remain outstanding. The initial PostgreSQL 20,000 sample benchmark (605 ms) and container HTTP suite passed on commit 77e04ee. The full expanded projection matrix must pass on the final head. Synthetic generic provider values are not proof of actual provider normalization. No live Garmin transfer is authorized. The release gate now executes actual runtime field selection, authorization, OpenAPI and pinned SDK inventory checks; it fails on outstanding classified gaps, not a hardcoded placeholder. Do not merge or deploy this preview.

## Local field-shape audit and ongoing provider drift
The checked-in provider-shape contract classifies 2626 known normalized JSON/FIT/body paths and types. New or type-changed keys are denied by the API independently of the monitor. The Garmin worker emits bounded count-only `provider_shape_review_required` warnings on newly inserted or updated records; a truncated scan is explicitly not complete. It never logs key names or values and does not interrupt synchronization.

The root-only existing Darkube admin bundle includes `node /opt/athlete-admin/admin.mjs audit-provider-shape`. Run only after separately authorized local operator review. It scans normalized records, FIT message headers and all normalized indexed samples, and manual body values in a read-only repeatable-read transaction. It writes field paths/types/counts (not values) to a mode-0600 local report and prints only counts/path. Keep that report inside the trusted environment; field names can themselves be sensitive. No external API or MCP endpoint exposes it. Exit 2 means unknown paths/type drift or incomplete scan; exit 1 means audit failed. CI uses synthetic fixtures, never the production DB. Actual production shape review remains a genuine release gate; do not mark the inventory complete without evidence.

The report summary includes a SHA-256 digest and exact shape-contract Git blob fingerprint. The release gate requires a complete reviewed local audit with zero unclassified paths, zero type drift and zero truncation, plus reviewer attribution and the current contract fingerprint. A status-only edit cannot satisfy this check. Do not copy the full local report into Git or ChatGPT; use reviewed sanitized path classifications and count-only evidence.

### Pre-release audit on the current V5 deployment (no migration/deploy needed)
The standalone [collector](../../../scripts/provider-shape-collect.mjs) can be transferred by the authorized root operator to `/opt/athlete-admin/scripts/provider-shape-collect.mjs` in the already deployed container (the existing admin bundle has the pinned pg dependency). After explicit authorization, run:

```sh
node /opt/athlete-admin/scripts/provider-shape-collect.mjs --confirm-local-audit
```

It writes a private mode-0600 path/type/count collection report. It scans the actual decoded FIT records using a bounded server-side cursor, separately scans the indexed samples, and checks their per-series row counts. It does not retrieve raw binary archives or expose payload values, account identifiers or credentials. On the reviewed PR checkout in a trusted local environment, classify the protected report:

```sh
node scripts/audit-provider-shape.mjs --classify /trusted/path/collection.json
```

No network service or V6 deployment is necessary. A nonzero coverage mismatch, truncation, unknown path or type drift blocks release; resolve and repeat the local audit. Share only reviewed sanitized field-path decisions and the count-only evidence, never the private report itself. No production action is performed by this PR.
