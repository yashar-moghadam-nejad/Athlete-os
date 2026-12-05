# Garmin Connect Personal API capabilities

Reviewed 2026-12-02. Sources: [official Swagger, OpenAPI 1.0.0](https://developer.garmin.com/gc-developer-program/personal/swagger-docs/), [Personal API FAQ](https://developer.garmin.com/gc-developer-program/personal/personal-faq/), [official Python reference at 958ef58](https://github.com/garmin/connect-personal-api-python/tree/958ef5883ba3b74f1b27a5c00dafc4e96351e723), [FIT SDK](https://developer.garmin.com/fit/). All documented capabilities below still require live verification. Device omissions cannot be classified without live evidence.

| Dataset / metrics | Official source and identity | Status |
|---|---|---|
| Authentication | POST /personalapitoken-service/personal-api/personal-api-key/token with ApiKey header. Reference reads a plain JWT and its exp claim; bearer GETs. No refresh token. | DOCUMENTED |
| Daily energy, steps, min/max/resting HR, stress and durations, waking respiration | GET /usersummary-service/usersummary/daily?calendarDate=YYYY-MM-DD, keyed by calendarDate. totalKilocalories, activeKilocalories, bmrKilocalories, totalSteps, minHeartRate, maxHeartRate, restingHeartRate, averageStressLevel, restStressDuration, lowStressDuration, mediumStressDuration, highStressDuration, uncategorizedStressDuration (seconds), avgWakingRespirationValue. Activity calories are independent. | DOCUMENTED |
| Daily HR series and average | GET /wellness-service/wellness/dailyHeartRate?date=YYYY-MM-DD, keyed by a date string or calendarDate.localDate. heartRateValueDescriptors map timestamp and heartrate to indices in heartRateValues. Average is app-derived over available samples. | DOCUMENTED |
| Steps and stress cross-check | GET /usersummary-service/stats/{steps,stress}/daily/{startDate}/{endDate}. Same-day summaries overlap daily source; excluded from ingestion for this implementation. Stress response documents durations in seconds. | DOCUMENTED |
| Stress/respiration sample timeline, stress boundary semantics | No matching sample endpoint in public Swagger. Display official durations without binning hypothetical samples. | NOT_VERIFIED |
| Sleep | GET /sleep-service/sleep/dailySleep?date=YYYY-MM-DD. ID and calendarDate identify sleep. sleepScores.overall is live-verification pending (Swagger map has arbitrary keys). sleepTimeSeconds excludes naps; stage totals are seconds; GMT bounds are epoch milliseconds; quality, avgHeartRate, averageRespirationValue, averageSpO2Value, avgSleepStress, dailyNapDTOS, breathingDisruptionSeverity are documented. | DOCUMENTED |
| Sleep intervals, restlessness, skin-temperature variation | No explicit fields in documented daily sleep schema. Preserve unexpected fields and inspect trusted live data before mapping. | NOT_VERIFIED |
| HRV | GET /hrv-service/hrv/{calendarDate}. hrvSummary.calendarDate, lastNightAvg, weeklyAvg, status, baseline.balancedLow/balancedUpper; hrvReadings with readingTimeGMT and hrvValue. Milliseconds for HRV values. | DOCUMENTED |
| VO₂ max | GET /metrics-service/metrics/maxmet/daily/{startDate}/{endDate}, optional sport filters RUNNING and CYCLING. generic and cycling VO2MaxDTO objects carry calendarDate, vo2MaxPreciseValue, vo2MaxValue. Only consider returned dates. Confirm generic mapping with live running data. | DOCUMENTED |
| Lactate threshold HR | Activity detail summaryDTO.lactateThresholdHeartRate in bpm, as observed on that activity. No standalone fitness history endpoint verified. | DOCUMENTED |
| Activity catalog/search | GET /activity-service/activity/activityTypes/simple (key, parent); GET /activitylist-service/activities/search/activities (start zero-based, limit default 99, local startDate/endDate inclusive, excludeChildren=false). Activity ID int64, ownerId identifies owner, parentId identifies parent. Search has mutable offset pagination. | DOCUMENTED |
| Activity details | GET /activity-service/activity/{activityId} (summaryDTO, splitSummaries, original time zone, metadataDTO ordered childIds and UTC lastUpdateDate). Metrics and units mapped using DTO fields or FIT SDK. Sport-specific optional fields may be absent. | DOCUMENTED |
| Original file | GET /download-service/files/activity/{activityId}; ZIP response. Archive original response plus extracted FIT bytes. FIT session/lap/length/set/event/record messages support optional sport metrics and developer fields. | DOCUMENTED |
| Historical zones | Search documents recorded hrTimeInZone/powerTimeInZone. Standalone zone settings may reflect current settings, so they are excluded. Historical boundaries require evidence in the individual activity/FIT. | NOT_VERIFIED |

Public docs provide no verified universal history start or quota for these requests. Run date endpoints in one-day windows. Historical health start is an explicit operator-supplied first possible date, while activity discovery starts without a lower date filter. No unrelated endpoint is called. Full selected JSON may contain incidental out-of-scope fields, which are kept private in the archive and excluded from health summaries.

The Germany deployment incident reported a date string for heart rate, sleep metadata without a recorded session, and an HTTP success with zero response bytes for a historical HRV date. Synthetic regressions cover these forms. The worker archives their original bytes and advances the daily cursor without creating missing measurements.

Public key issuance instructions require acceptance of terms in Garmin Connect. The key-issuance terms were not available in public documentation reviewed here. The owner must confirm archival, FIT retention and export rights before enabling the live worker. Coach access is denied throughout.

## Implementation order

1. Add account-scoped schema, archives and durable cursors. Use conditional leases and transactionally fenced canonical writes. Prove with fixture replay before enabling a scheduler.
2. Build the Garmin client and per-dataset adapters. Keep raw revisions available for reprocessing and use documented IDs, dates and activity detail versions for reconciliation.
3. Render health, recovery and fitness from stored observations. Add activity discovery, private FIT decoding and an expandable generic detail with multisport hierarchy.
4. Add athlete-only navigation, dashboard and settings. Verify existing application behavior and prepare a staging PR for Issue #35.
