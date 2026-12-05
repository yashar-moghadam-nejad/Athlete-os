-- Additive, privacy-preserving extension. Existing assignments receive no analytics permission.
ALTER TABLE coach_assignments
  ADD COLUMN share_activities BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN share_recovery BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN share_health BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN sharing_version INTEGER NOT NULL DEFAULT 0;
