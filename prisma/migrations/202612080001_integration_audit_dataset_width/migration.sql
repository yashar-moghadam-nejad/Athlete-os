-- Preserve complete V2 dataset identifiers in access audit events.
-- Widen only; existing V1 records and all access controls remain unchanged.
ALTER TABLE integration_access_events ALTER COLUMN dataset TYPE VARCHAR(64);
