-- Additive, no credentials or provider approval are seeded.
ALTER TABLE integration_credentials DROP CONSTRAINT integration_scope_allowlist;
ALTER TABLE integration_credentials ADD CONSTRAINT integration_scope_allowlist CHECK (
 scopes <@ ARRAY['activities','daily_health','recovery','body_composition','competitions']::text[]
 OR scopes <@ ARRAY['v2:body_composition:read','v2:competitions:read','v2:activities:read','v2:activity_details:read','v2:daily_health:read','v2:sleep:read','v2:hrv:read','v2:fitness:read','v2:heart_summary:read','v2:heart_samples:read','v2:hrv_samples:read','v2:sleep_naps:read','v2:activity_splits:read','v2:fit_samples:read','v2:fit_laps:read','v2:fit_sets:read','v2:fit_zones:read','v2:sport_catalog:read']::text[]
);
ALTER TABLE integration_credentials ADD CONSTRAINT integration_v2_provider_gate CHECK (
 mode <> 'live' OR NOT (scopes && ARRAY['v2:activities:read','v2:activity_details:read','v2:daily_health:read','v2:sleep:read','v2:hrv:read','v2:fitness:read','v2:heart_summary:read','v2:heart_samples:read','v2:hrv_samples:read','v2:sleep_naps:read','v2:activity_splits:read','v2:fit_samples:read','v2:fit_laps:read','v2:fit_sets:read','v2:fit_zones:read','v2:sport_catalog:read']::text[])
);
