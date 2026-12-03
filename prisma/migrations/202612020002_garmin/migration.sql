-- CreateTable
CREATE TABLE "garmin_connections" (
    "athleteId" UUID NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "providerId" TEXT,
    "validatedAt" TIMESTAMPTZ(3),
    "retryAt" TIMESTAMPTZ(3),
    "lastError" TEXT,

    CONSTRAINT "garmin_connections_pkey" PRIMARY KEY ("athleteId")
);

-- CreateTable
CREATE TABLE "garmin_jobs" (
    "athleteId" UUID NOT NULL,
    "dataset" TEXT NOT NULL,
    "subject" TEXT NOT NULL DEFAULT '',
    "cursor" JSONB,
    "dueAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "leaseUntil" TIMESTAMPTZ(3),
    "fence" INTEGER NOT NULL DEFAULT 0,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT,
    "lastSuccess" TIMESTAMPTZ(3),

    CONSTRAINT "garmin_jobs_pkey" PRIMARY KEY ("athleteId","dataset","subject")
);

-- CreateTable
CREATE TABLE "garmin_runs" (
    "id" UUID NOT NULL,
    "athleteId" UUID NOT NULL,
    "dataset" TEXT NOT NULL,
    "at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "inserted" INTEGER NOT NULL DEFAULT 0,
    "updated" INTEGER NOT NULL DEFAULT 0,
    "unchanged" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT,

    CONSTRAINT "garmin_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "garmin_archives" (
    "athleteId" UUID NOT NULL,
    "dataset" TEXT NOT NULL,
    "sourceKey" TEXT NOT NULL,
    "hash" CHAR(64) NOT NULL,
    "fetchedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "bytes" BYTEA NOT NULL,
    "payload" JSONB,
    "parserVersion" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "garmin_archives_pkey" PRIMARY KEY ("athleteId","dataset","sourceKey","hash")
);

-- CreateTable
CREATE TABLE "garmin_records" (
    "athleteId" UUID NOT NULL,
    "dataset" TEXT NOT NULL,
    "sourceKey" TEXT NOT NULL,
    "date" DATE,
    "occurredAt" TIMESTAMPTZ(3),
    "observedAt" TIMESTAMPTZ(3) NOT NULL,
    "providerVersion" TIMESTAMPTZ(3),
    "sourceHash" CHAR(64) NOT NULL,
    "parentId" TEXT,
    "typeKey" TEXT,
    "groupKey" TEXT,
    "duration" DOUBLE PRECISION,
    "calories" DOUBLE PRECISION,
    "distance" DOUBLE PRECISION,
    "data" JSONB NOT NULL,

    CONSTRAINT "garmin_records_pkey" PRIMARY KEY ("athleteId","dataset","sourceKey")
);

-- CreateTable
CREATE TABLE "garmin_files" (
    "hash" CHAR(64) NOT NULL,
    "bytes" BYTEA NOT NULL,
    "length" INTEGER NOT NULL,

    CONSTRAINT "garmin_files_pkey" PRIMARY KEY ("hash")
);

-- CreateTable
CREATE TABLE "garmin_file_links" (
    "athleteId" UUID NOT NULL,
    "activityId" TEXT NOT NULL,
    "hash" CHAR(64) NOT NULL,
    "fetchedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "parserVersion" TEXT NOT NULL,
    "status" TEXT NOT NULL,

    CONSTRAINT "garmin_file_links_pkey" PRIMARY KEY ("athleteId","activityId","hash")
);

-- CreateTable
CREATE TABLE "garmin_samples" (
    "athleteId" UUID NOT NULL,
    "dataset" TEXT NOT NULL,
    "sourceKey" TEXT NOT NULL,
    "series" TEXT NOT NULL,
    "ordinal" INTEGER NOT NULL,
    "occurredAt" TIMESTAMPTZ(3),
    "value" DOUBLE PRECISION,
    "attributes" JSONB NOT NULL,

    CONSTRAINT "garmin_samples_pkey" PRIMARY KEY ("athleteId","dataset","sourceKey","series","ordinal")
);

-- CreateIndex
CREATE UNIQUE INDEX "garmin_connections_providerId_key" ON "garmin_connections"("providerId");

-- CreateIndex
CREATE INDEX "garmin_jobs_athleteId_dueAt_idx" ON "garmin_jobs"("athleteId", "dueAt");

-- CreateIndex
CREATE INDEX "garmin_runs_athleteId_at_idx" ON "garmin_runs"("athleteId", "at");

-- CreateIndex
CREATE INDEX "garmin_records_athleteId_dataset_date_idx" ON "garmin_records"("athleteId", "dataset", "date");

-- CreateIndex
CREATE INDEX "garmin_records_athleteId_dataset_parentId_occurredAt_idx" ON "garmin_records"("athleteId", "dataset", "parentId", "occurredAt");

-- CreateIndex
CREATE INDEX "garmin_records_athleteId_dataset_typeKey_date_idx" ON "garmin_records"("athleteId", "dataset", "typeKey", "date");

-- CreateIndex
CREATE INDEX "garmin_file_links_hash_idx" ON "garmin_file_links"("hash");

-- CreateIndex
CREATE INDEX "garmin_samples_athleteId_dataset_sourceKey_series_occurredA_idx" ON "garmin_samples"("athleteId", "dataset", "sourceKey", "series", "occurredAt");

-- AddForeignKey
ALTER TABLE "garmin_connections" ADD CONSTRAINT "garmin_connections_athleteId_fkey" FOREIGN KEY ("athleteId") REFERENCES "athlete_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "garmin_jobs" ADD CONSTRAINT "garmin_jobs_athleteId_fkey" FOREIGN KEY ("athleteId") REFERENCES "garmin_connections"("athleteId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "garmin_runs" ADD CONSTRAINT "garmin_runs_athleteId_fkey" FOREIGN KEY ("athleteId") REFERENCES "garmin_connections"("athleteId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "garmin_archives" ADD CONSTRAINT "garmin_archives_athleteId_fkey" FOREIGN KEY ("athleteId") REFERENCES "garmin_connections"("athleteId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "garmin_records" ADD CONSTRAINT "garmin_records_athleteId_fkey" FOREIGN KEY ("athleteId") REFERENCES "garmin_connections"("athleteId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "garmin_file_links" ADD CONSTRAINT "garmin_file_links_athleteId_fkey" FOREIGN KEY ("athleteId") REFERENCES "garmin_connections"("athleteId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "garmin_file_links" ADD CONSTRAINT "garmin_file_links_hash_fkey" FOREIGN KEY ("hash") REFERENCES "garmin_files"("hash") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "garmin_samples" ADD CONSTRAINT "garmin_samples_athleteId_dataset_sourceKey_fkey" FOREIGN KEY ("athleteId", "dataset", "sourceKey") REFERENCES "garmin_records"("athleteId", "dataset", "sourceKey") ON DELETE CASCADE ON UPDATE CASCADE;


ALTER TABLE "garmin_files" ADD CONSTRAINT "garmin_files_length_check" CHECK ("length" = octet_length("bytes"));
