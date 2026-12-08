# V6 roadmap 1.4.2 — owner-local archive shape evidence

Date: 2026-12-08. PR #82 head 9eaef5a8aa5adb52b8dada55c8de8d140da9feb1. Collector source blob 4b408785dceb7b3b8bc46bc3eaa1725ecae71843. Evidence is the operator-reported terminal summary after successful integrity verification and 12 self-tests; no independent inspection of the local report. Report SHA-256 supplied by operator: c0d781ff458cd48392e6e6588cae6e68ea4f67d1afce81935394c918002525fb. No raw payload values, account identifiers, or individual dates included.

## Archive shape scan
complete=true; 1,863 JSON archive revisions; 1,008 matched record comparisons, of which 875 same source hash and 133 different hash. 606 distinct dataset/path combinations; zero per-record missing path, missing concrete type or null-only-in-actual comparison gaps. 26 expected sleep_metadata record occurrences remain missing. 275 HRV empty bytes excluded from JSON shape traversal. FIT binary archives outside scope (see 1.4.1).

| Dataset | Revisions | Archive paths | Seen in matched records | Not in expected normalization | Archive types not expected (paths) |
|---|---:|---:|---:|---:|---:|
| activity |18|148|148|0|0|
| catalog |1|3|3|0|0|
| detail |86|172|172|0|0|
| fitness |343|8|6|2|0|
| health |361|109|109|0|0|
| heart |356|17|17|0|10|
| hrv |345|27|27|0|0|
| sleep |353|122|122|0|16|
| Total |1863|606|604|2|26|

604/606 (99.67%) is global matched path presence only, not complete value preservation, per-day coverage, or API exposure. Root wrapper paths may be structural. Path-level aggregation may hide per-instance differences; array ordinal/value equality was not tested. Missing sleep records do not enter matched record comparisons. Two fitness paths and 26 archive type differences require exact schema-only review before classification; no inference that these are all nulls or harmless wrapper fields. No raw archive path names with dynamic identifiers should be transferred. Review locally and disclose only bounded schema path/type metadata, not values.

## Sleep recovery eligibility
26 metadata-only archive revisions across 23 unique request days; all 23 checked. 21 eligible_insert; 2 latest_not_metadata; no other statuses reported. These are snapshot predictions under the existing latest-archive recovery policy, not write authorization or a guarantee of later eligibility. Revalidate at execution time and retain older archives. Do not recover superseded metadata over later measured/empty responses. No recovery executed.

## CI checkpoint
For 9eaef5a8aa5adb52b8dada55c8de8d140da9feb1, dependency audit success (47996338761), setup validation (47996338739) lint and Garmin suite passed, build in progress at inspection. API governance failed at existing release coverage gate. Do not infer full deployment validation.

## Next
Review the two fitness paths and 26 archive type differences using the local shape report; retain unknown paths pending verified interpretation. Then reconcile inventory decisions and pending semantics; do not mark release evidence complete. No code change, database mutation, merge, migration, deploy, or live scope activation.

## 1.5 closure — all 28 schema-only differences

Operator supplied the bounded path/type subset from the same local report. Two fitness paths are structural wrapper/null-only, ten heart and sixteen sleep paths have only additional null types. This does not establish exact value preservation or remove the separate 21-day recovery gap. No new normalized contract path required for raw wrappers; existing null acceptance and source retention remain. See [INVENTORY-DECISIONS-1.5.json](INVENTORY-DECISIONS-1.5.json) for exact schema/type decisions.

| Dataset | Path | Archive types | Expected types | Decision |
|---|---|---|---|---|
| fitness | `[].cycling` | null | none | NULL_ONLY_BRANCH |
| fitness | `[]` | object | none | STRUCTURAL_WRAPPER |
| heart | `endTimestampGMT` | null, string | string | ADDITIONAL_NULL_ONLY |
| heart | `endTimestampLocal` | null, string | string | ADDITIONAL_NULL_ONLY |
| heart | `heartRateValueDescriptors` | array, null | array | ADDITIONAL_NULL_ONLY |
| heart | `heartRateValues` | array, null | array | ADDITIONAL_NULL_ONLY |
| heart | `lastSevenDaysAvgRestingHeartRate` | null, number | number | ADDITIONAL_NULL_ONLY |
| heart | `maxHeartRate` | null, number | number | ADDITIONAL_NULL_ONLY |
| heart | `minHeartRate` | null, number | number | ADDITIONAL_NULL_ONLY |
| heart | `restingHeartRate` | null, number | number | ADDITIONAL_NULL_ONLY |
| heart | `startTimestampGMT` | null, string | string | ADDITIONAL_NULL_ONLY |
| heart | `startTimestampLocal` | null, string | string | ADDITIONAL_NULL_ONLY |
| sleep | `awakeSleepSeconds` | null, number | number | ADDITIONAL_NULL_ONLY |
| sleep | `calendarDate` | null, string | string | ADDITIONAL_NULL_ONLY |
| sleep | `deepSleepSeconds` | null, number | number | ADDITIONAL_NULL_ONLY |
| sleep | `id` | null, number | number | ADDITIONAL_NULL_ONLY |
| sleep | `lightSleepSeconds` | null, number | number | ADDITIONAL_NULL_ONLY |
| sleep | `napTimeSeconds` | null, number | number | ADDITIONAL_NULL_ONLY |
| sleep | `remSleepSeconds` | null, number | number | ADDITIONAL_NULL_ONLY |
| sleep | `sleepEndTimestampGMT` | null, number | number | ADDITIONAL_NULL_ONLY |
| sleep | `sleepEndTimestampLocal` | null, number | number | ADDITIONAL_NULL_ONLY |
| sleep | `sleepStartTimestampGMT` | null, number | number | ADDITIONAL_NULL_ONLY |
| sleep | `sleepStartTimestampLocal` | null, number | number | ADDITIONAL_NULL_ONLY |
| sleep | `sleepTimeSeconds` | null, number | number | ADDITIONAL_NULL_ONLY |
| sleep | `sleepWindowConfirmationType` | null, string | string | ADDITIONAL_NULL_ONLY |
| sleep | `sleepWindowConfirmed` | boolean, null | boolean | ADDITIONAL_NULL_ONLY |
| sleep | `unmeasurableSleepSeconds` | null, number | number | ADDITIONAL_NULL_ONLY |
| sleep | `userProfilePK` | null, number | number | ADDITIONAL_NULL_ONLY |
