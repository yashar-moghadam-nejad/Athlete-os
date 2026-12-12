BEGIN;
ALTER TABLE integration_credentials ADD COLUMN version integer NOT NULL DEFAULT 1;
ALTER TABLE integration_credentials
  DROP CONSTRAINT integration_scope_allowlist,
  DROP CONSTRAINT integration_garmin_gate,
  ADD CONSTRAINT integration_scope_allowlist CHECK (
    (version = 1 AND scopes <@ ARRAY['activities','daily_health','recovery','body_composition','competitions']::text[])
    OR (version = 2 AND scopes <@ ARRAY['v2:activity','v2:detail','v2:catalog','v2:health','v2:heart','v2:hrv',
      'v2:fitness','v2:sleep','v2:sleep_context','v2:fit','v2:body','v2:races']::text[])
  ),
  ADD CONSTRAINT integration_garmin_gate CHECK (
    mode <> 'live' OR garmin_confirmed_at IS NOT NULL
    OR (version = 1 AND NOT (scopes && ARRAY['activities','daily_health','recovery']::text[]))
    OR (version = 2 AND scopes <@ ARRAY['v2:body','v2:races']::text[])
  );
COMMIT;
