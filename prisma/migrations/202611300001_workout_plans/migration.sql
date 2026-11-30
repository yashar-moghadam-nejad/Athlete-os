CREATE TABLE "workout_plans" (
  "id" UUID NOT NULL,
  "training_session_id" UUID NOT NULL,
  "content" JSONB NOT NULL,
  "notes" VARCHAR(4000),
  "created_by" UUID NOT NULL,
  "updated_by" UUID NOT NULL,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(3) NOT NULL,
  "version" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "workout_plans_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "workout_plans_training_session_id_key" UNIQUE ("training_session_id"),
  CONSTRAINT "workout_plans_training_session_id_fkey" FOREIGN KEY ("training_session_id") REFERENCES "training_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "workout_plans_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "workout_plans_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "workout_plans_content_object" CHECK (jsonb_typeof("content") = 'object'),
  CONSTRAINT "workout_plans_version_nonnegative" CHECK ("version" >= 0)
);
