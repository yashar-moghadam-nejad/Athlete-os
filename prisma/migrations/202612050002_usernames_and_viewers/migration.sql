BEGIN;

ALTER TYPE "Role" ADD VALUE 'VIEWER';

-- Abort atomically if legacy emails collide under case-insensitive sign-in.
CREATE UNIQUE INDEX users_email_lower_key ON users (lower(email));

ALTER TABLE users ADD COLUMN username VARCHAR(48);
UPDATE users SET username = 'user-' || id::text;
ALTER TABLE users ALTER COLUMN username SET DEFAULT ('user-' || gen_random_uuid()::text);
ALTER TABLE users ALTER COLUMN username SET NOT NULL;
ALTER TABLE users ADD CONSTRAINT users_username_format
  CHECK (username COLLATE "C" ~ '^[a-z0-9][a-z0-9._-]{2,47}$');
CREATE UNIQUE INDEX users_username_key ON users (username);

CREATE TABLE viewer_assignments (
  viewer_user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  athlete_id UUID NOT NULL REFERENCES athlete_profiles(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  share_activities BOOLEAN NOT NULL DEFAULT false,
  share_health BOOLEAN NOT NULL DEFAULT false,
  share_recovery BOOLEAN NOT NULL DEFAULT false,
  share_body BOOLEAN NOT NULL DEFAULT false,
  share_races BOOLEAN NOT NULL DEFAULT false,
  version INTEGER NOT NULL DEFAULT 0,
  revoked_at TIMESTAMPTZ(3)
);
CREATE INDEX viewer_assignments_athlete_id_idx ON viewer_assignments (athlete_id);

COMMIT;
