# V6 API v2 — runtime preview (not release ready)
Base path: `/api/integration/v2`. V5 `/api/integration/v1` is unchanged. Use HTTPS and `Authorization: Bearer aos_v2_…`; owner-created, expiring, revocable keys; no cookies, no token in URL. V1 keys cannot authenticate to V2. Scope syntax `v2:<dataset>:read`; no automatic grant expansion. Provider-backed datasets are synthetic-only; manual live scopes require explicit owner consent and are not activated by this PR.
 
| Method | Path | Purpose |
|---|---|---|
| GET | /status | Connection and permitted datasets |
| GET | /datasets | Scope-filtered dataset discovery |
| GET | /datasets/{dataset} | Typed field dictionary, units, operations |
| POST | /query | Date-bounded projection, filters, aggregation, pagination, coverage and freshness |
 
Datasets: `body_composition`, `competitions`, `activities`, `activity_details`, `daily_health`, `sleep`, `hrv`, `fitness`, `heart_summary`, `heart_samples`, `hrv_samples`, `sleep_naps`, `activity_splits`, `fit_zone_summary`, `fit_zones`, `fit_activity`, `fit_sessions`, `fit_sessions_arrays`, `fit_laps`, `fit_laps_arrays`, `fit_lengths`, `fit_lengths_arrays`, `fit_samples`, `fit_samples_arrays`, `fit_events`, `fit_sets`, `fit_sets_arrays`, `fit_jumps`, `fit_splits`, `fit_splits_arrays`, `fit_split_summaries`, `fit_split_summari_arrays`, `fit_climbs`, `fit_totals`, `fit_weight`, `fit_blood_pressure`, `fit_monitoring`, `fit_monitoring_arrays`, `fit_monitoring_hr`, `fit_spo2`, `fit_hr`, `fit_hr_arrays`, `fit_stress`, `fit_max_met`, `fit_body_battery`, `fit_body_battery_arrays`, `fit_steps`, `fit_steps_arrays`, `fit_hsa_spo2`, `fit_hsa_spo2_arrays`, `fit_hsa_stress`, `fit_hsa_stress_arrays`, `fit_hsa_respiration`, `fit_hsa_respirati_arrays`, `fit_hsa_heart`, `fit_hsa_heart_arrays`, `fit_wrist_temperature`, `fit_wrist_tempera_arrays`, `fit_sleep_level`, `fit_dive_summary`, `fit_hrv_arrays`, `fit_beat_intervals`, `fit_beat_interval_arrays`, `fit_hrv_status`, `fit_hrv_values`, `fit_respiration`, `fit_sleep_assessment`, `fit_sleep_disruption`, `fit_sleep_severity`, `fit_nap_events`, `fit_skin_temp`, `sport_catalog`. See [OpenAPI v2](../openapi-v2.json) and [full standard FIT profile inventory](fit-profile-inventory.json).
 
Query example (synthetic only):
 
```json
{"dataset":"fit_samples","start_date":"2026-12-01","end_date":"2026-12-01","fields":["ordinal","heartRate"],"limit":100}
```
 
Use the returned `next_cursor` in the same query; changed query/results invalidate it. Maximum 90 days inclusive, 32 fields, 8 filters, 6 aggregates, 2 group keys, 100 rows per page, 20,000 in-memory scan, 64 KiB response. If fields omitted first 32 are selected. Date-only values preserve source dates; timestamps are UTC. Missing values are null, not zero. Synthetic fixtures are illustrative, not provider payloads. Scope restrictions are enforced in the application and additive migration `202612070002_integration_v2_scopes`; no schema changes to Prisma models, no new infrastructure. Do not apply to production until separate approval. Rollback application first; retain additive constraints unless a separately reviewed migration removes them after V2 keys are revoked.
 
## Still blocked
Provider-source reader is implemented for disposable PostgreSQL validation, including indexed scalar FIT reads and deterministic latest decoded revision. It is not callable by live API credentials. Real provider payload semantics, full FIT profile coverage, field-level source-to-output proof and future provider drift governance remain outstanding. The initial PostgreSQL 20,000 sample benchmark (605 ms) and container HTTP suite passed on commit 77e04ee. The full expanded projection matrix must pass on the final head. Synthetic generic provider values are not proof of actual provider normalization. No live Garmin transfer is authorized. The release gate now executes actual runtime field selection, authorization, OpenAPI and pinned SDK inventory checks; it fails on outstanding classified gaps, not a hardcoded placeholder. Do not merge or deploy this preview.
