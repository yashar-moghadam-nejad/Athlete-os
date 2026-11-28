CREATE TYPE "Role" AS ENUM ('ATHLETE','COACH');
CREATE TYPE "Slot" AS ENUM ('AM','PM');
CREATE TYPE "Sport" AS ENUM ('RUNNING','CYCLING','SWIMMING','STRENGTH','MOBILITY','RECOVERY','OTHER','REST');
CREATE TYPE "RaceType" AS ENUM ('RUNNING','TRIATHLON','CYCLING','SWIMMING','OTHER');
CREATE TYPE "RegistrationStatus" AS ENUM ('NOT_REGISTERED','REGISTERED','CLOSED');
CREATE TYPE "RaceStatus" AS ENUM ('PLANNED','COMPLETED','CANCELLED','DNS','DNF');

CREATE TABLE users (
  id UUID PRIMARY KEY, email VARCHAR(254) NOT NULL UNIQUE,
  display_name VARCHAR(100) NOT NULL, password_hash TEXT NOT NULL,
  role "Role" NOT NULL, is_active BOOLEAN NOT NULL DEFAULT true,
  must_change_password BOOLEAN NOT NULL DEFAULT true,
  session_version INTEGER NOT NULL DEFAULT 0 CHECK(session_version >= 0),
  created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ(3) NOT NULL,
  CONSTRAINT users_email_normalized CHECK(email = lower(btrim(email)))
);
CREATE TABLE athlete_profiles (
  id UUID PRIMARY KEY, user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMPTZ(3) NOT NULL
);
CREATE TABLE coach_assignments (
  id UUID PRIMARY KEY, athlete_id UUID NOT NULL REFERENCES athlete_profiles(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  coach_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  granted_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, revoked_at TIMESTAMPTZ(3),
  CONSTRAINT coach_dates CHECK(revoked_at IS NULL OR revoked_at >= granted_at)
);
CREATE INDEX coach_assignments_coach_user_id_idx ON coach_assignments(coach_user_id);
CREATE UNIQUE INDEX coach_assignments_one_active ON coach_assignments(athlete_id) WHERE revoked_at IS NULL;
CREATE TABLE training_sessions (
  id UUID PRIMARY KEY, athlete_id UUID NOT NULL REFERENCES athlete_profiles(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  training_date DATE NOT NULL, slot "Slot" NOT NULL, sport "Sport" NOT NULL, title VARCHAR(150) NOT NULL,
  training_type VARCHAR(100), target_duration_min INTEGER, target_distance_m INTEGER, target_intensity VARCHAR(100), notes VARCHAR(4000),
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  updated_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMPTZ(3) NOT NULL,
  version INTEGER NOT NULL DEFAULT 0 CHECK(version >= 0),
  CONSTRAINT training_duration_valid CHECK(target_duration_min IS NULL OR (target_duration_min >= 0 AND (sport = 'REST' OR target_duration_min > 0))),
  CONSTRAINT training_distance_valid CHECK(target_distance_m IS NULL OR (target_distance_m >= 0 AND (sport = 'REST' OR target_distance_m > 0)))
);
CREATE INDEX training_sessions_athlete_id_training_date_slot_idx ON training_sessions(athlete_id,training_date,slot);
CREATE TABLE races (
  id UUID PRIMARY KEY, athlete_id UUID NOT NULL REFERENCES athlete_profiles(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  name VARCHAR(150) NOT NULL, race_type "RaceType" NOT NULL, race_date DATE NOT NULL,
  location VARCHAR(200), distance_m INTEGER CHECK(distance_m > 0), distance_notes VARCHAR(300),
  target_finish_seconds INTEGER CHECK(target_finish_seconds > 0), registration_status "RegistrationStatus" NOT NULL DEFAULT 'NOT_REGISTERED',
  race_status "RaceStatus" NOT NULL DEFAULT 'PLANNED', official_url VARCHAR(2048), notes VARCHAR(4000),
  actual_finish_seconds INTEGER CHECK(actual_finish_seconds > 0),
  is_primary BOOLEAN NOT NULL DEFAULT false,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  updated_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMPTZ(3) NOT NULL,
  version INTEGER NOT NULL DEFAULT 0 CHECK(version >= 0),
  CONSTRAINT race_actual_completed CHECK(actual_finish_seconds IS NULL OR race_status = 'COMPLETED'),
  CONSTRAINT race_primary_planned CHECK(NOT is_primary OR race_status = 'PLANNED')
);
CREATE INDEX races_athlete_id_race_date_idx ON races(athlete_id,race_date);
CREATE UNIQUE INDEX races_one_primary ON races(athlete_id) WHERE is_primary;
CREATE TABLE login_throttle (
  key VARCHAR(80) PRIMARY KEY, window_start TIMESTAMPTZ(3) NOT NULL,
  attempts INTEGER NOT NULL CHECK(attempts >= 0)
);
