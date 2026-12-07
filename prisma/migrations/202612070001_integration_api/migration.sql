-- Additive, no credentials or production permissions are seeded.
CREATE TABLE integration_credentials (
 id uuid PRIMARY KEY,
 athlete_id uuid NOT NULL REFERENCES athlete_profiles(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 name varchar(80) NOT NULL,
 token_hash char(64) NOT NULL UNIQUE,
 mode varchar(12) NOT NULL CHECK (mode IN ('synthetic','live')),
 scopes text[] NOT NULL DEFAULT ARRAY[]::text[],
 garmin_confirmed_at timestamptz(3),
 created_at timestamptz(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 expires_at timestamptz(3) NOT NULL,
 revoked_at timestamptz(3),
 last_access_at timestamptz(3),
 window_start timestamptz(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 requests integer NOT NULL DEFAULT 0 CHECK (requests >= 0),
 CONSTRAINT integration_scope_allowlist CHECK (scopes <@ ARRAY['activities','daily_health','recovery','body_composition','competitions']::text[]),
 CONSTRAINT integration_garmin_gate CHECK (mode <> 'live' OR garmin_confirmed_at IS NOT NULL OR NOT (scopes && ARRAY['activities','daily_health','recovery']::text[]))
);
CREATE INDEX integration_credentials_athlete_id_revoked_at_expires_at_idx ON integration_credentials(athlete_id, revoked_at, expires_at);
CREATE TABLE integration_access_events (
 id uuid PRIMARY KEY,
 credential_id uuid NOT NULL REFERENCES integration_credentials(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 at timestamptz(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 operation varchar(24) NOT NULL,
 dataset varchar(24),
 outcome varchar(24) NOT NULL
);
CREATE INDEX integration_access_events_credential_id_at_idx ON integration_access_events(credential_id, at);
