-- Run as the database owner after migrations, with fresh, unprivileged LOGIN
-- roles supplied via psql variables web_role and worker_role. Uses public schema.
BEGIN;
GRANT USAGE ON SCHEMA public TO :"web_role", :"worker_role";

GRANT SELECT ON users, athlete_profiles, coach_assignments, viewer_assignments,
  races, body_analyses, login_throttle, auth_sessions,
  garmin_jobs, garmin_runs, garmin_records, garmin_file_links,
  garmin_files, garmin_samples TO :"web_role";
GRANT UPDATE (display_name, updated_at, password_hash, must_change_password, session_version) ON users TO :"web_role";
-- PostgreSQL needs UPDATE on at least one column for the athlete row lock.
GRANT UPDATE (updated_at) ON athlete_profiles TO :"web_role";
GRANT INSERT, UPDATE ON coach_assignments, viewer_assignments TO :"web_role";
GRANT INSERT, UPDATE, DELETE ON races, body_analyses TO :"web_role";
GRANT INSERT, UPDATE ON login_throttle TO :"web_role";
GRANT INSERT, DELETE ON auth_sessions TO :"web_role";
-- Integration administration and bookkeeping are web-only; worker receives no grants.
GRANT SELECT, INSERT, UPDATE ON integration_credentials TO :"web_role";
GRANT SELECT, INSERT ON integration_access_events TO :"web_role";
GRANT INSERT ON security_events TO :"web_role";
GRANT SELECT (id) ON security_events TO :"web_role";
GRANT SELECT ("athleteId", enabled, "validatedAt", "retryAt", "lastError") ON garmin_connections TO :"web_role";
GRANT INSERT ("athleteId"), UPDATE (enabled) ON garmin_connections TO :"web_role";
GRANT UPDATE (fence, "leaseUntil", "dueAt", attempts) ON garmin_jobs TO :"web_role";

GRANT SELECT (id, role, is_active) ON users TO :"worker_role";
GRANT SELECT ON athlete_profiles TO :"worker_role";
GRANT SELECT, INSERT ON garmin_connections TO :"worker_role";
GRANT UPDATE ("providerId", "validatedAt", "lastError", "retryAt") ON garmin_connections TO :"worker_role";
GRANT SELECT, INSERT, UPDATE ON garmin_jobs, garmin_records, garmin_file_links TO :"worker_role";
GRANT SELECT, INSERT ON garmin_runs, garmin_archives, garmin_files TO :"worker_role";
GRANT SELECT, INSERT, DELETE ON garmin_samples TO :"worker_role";
COMMIT;
