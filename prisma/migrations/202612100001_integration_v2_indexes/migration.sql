-- Additive ordered access paths. Garmin Samples already has the required keyset PK.
CREATE INDEX "garmin_archives_sleep_day_latest_idx"
  ON garmin_archives ("athleteId", "sourceKey", "fetchedAt" DESC, hash DESC) WHERE dataset = 'sleep';
CREATE INDEX "garmin_records_athleteId_dataset_date_sourceKey_idx"
  ON garmin_records ("athleteId", dataset, date, "sourceKey");
CREATE INDEX body_analyses_athlete_id_test_date_id_idx
  ON body_analyses (athlete_id, test_date, id);
CREATE INDEX races_athlete_id_race_date_id_idx
  ON races (athlete_id, race_date, id);
