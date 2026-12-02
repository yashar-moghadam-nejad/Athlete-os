-- Remove the retired weekly planner and its dependent workout builder.
-- Destructive: back up the database before applying.
BEGIN;
DROP TABLE "workout_plans";
DROP TABLE "training_sessions";
DROP TYPE "Slot";
DROP TYPE "Sport";
COMMIT;
