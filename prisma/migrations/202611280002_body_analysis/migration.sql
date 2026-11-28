CREATE TABLE "body_analyses" (
 "id" UUID NOT NULL,
 "athlete_id" UUID NOT NULL,
 "test_date" DATE NOT NULL,
 "test_time" VARCHAR(8),
 "device" VARCHAR(100) NOT NULL,
 "values" JSONB NOT NULL,
 "created_by" UUID NOT NULL,
 "updated_by" UUID NOT NULL,
 "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "updated_at" TIMESTAMPTZ(3) NOT NULL,
 "version" INTEGER NOT NULL DEFAULT 0,
 CONSTRAINT "body_analyses_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "body_analyses_athlete_id_fkey" FOREIGN KEY ("athlete_id") REFERENCES "athlete_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "body_analyses_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "body_analyses_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "body_values_object" CHECK (jsonb_typeof("values") = 'object'),
 CONSTRAINT "body_version_nonnegative" CHECK ("version" >= 0),
 CONSTRAINT "body_time_format" CHECK ("test_time" IS NULL OR "test_time" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$')
);
CREATE INDEX "body_analyses_athlete_id_test_date_idx" ON "body_analyses"("athlete_id","test_date");
