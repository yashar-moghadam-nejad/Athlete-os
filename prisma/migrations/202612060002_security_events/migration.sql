CREATE TABLE security_events (
  id uuid PRIMARY KEY,
  at timestamptz(3) NOT NULL DEFAULT now(),
  actor_id uuid,
  subject_id uuid,
  action varchar(48) NOT NULL
);
CREATE INDEX security_events_at_idx ON security_events (at);
