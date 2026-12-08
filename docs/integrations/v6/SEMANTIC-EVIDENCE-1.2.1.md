# V6 roadmap 1.2.1 — owner-local semantic evidence checkpoint

Date: 2026-12-08. Source ledger blob: f33d6e461929d4ed1e6dccb76602683be67a6b40. Collector commit: 4281c39392c419463bd146f96ed71c551a1ea02c. Installer commit: 87f9ba2db0c968c7f23e639ff4319cfcf3f9ceb9.
Evidence is operator-reported count-only output, not an independently inspected local report. No raw values, identifiers, private paths, credentials, or provider payloads are included. This is NOT final release evidence, authorization, a schema change, or a claim that every semantic issue is resolved.

## Coverage
- Complete bounded scan of 720 normalized records in the seven target datasets.
- 110/110 paths observed: 41 numeric, 62 string, seven null-only. Zero unexpected-type paths according to the collector.
- 83 latest single-session FIT comparators available; this does not mean every metric had 83 valid pairs.
- Report SHA-256 supplied by operator: 68ac07eb86898b95ff5ec9f8622b3c216cbf82bbfbe097db8aa7d4a1bb7e10fe (not independently recalculated).
- This audit excludes archive-only records and metadata-only sleep not present in normalized records.

## Evidence-supported implementation candidates (not approved yet)
| Path | Aggregate evidence | Proposed contract and remaining requirement |
|---|---|---|
| activity.avgStrideLength | 37/37 positive FIT avgStepLength pairs match JSON x10 within 2%; 38 finite JSON observations | JSON likely cm, API m via /100. Confirm provider step/stride definition, preserve provenance and validate applicability. One JSON observation lacks a valid comparison. |
| activity.avgVerticalOscillation | 37/37 positive pairs match JSON x10 | JSON likely cm, API mm via x10. Verify same metric definition and bounds. |
| activity.maxDoubleCadence | 38/38 positive pairs match JSON x0.5 against FIT maxCadence | Candidate API steps/min unchanged from JSON, running applicability and FIT cadence convention must be tested. |
| activity.beginTimestamp | 83/83 paired occurredAt matches epoch milliseconds within 1 second | Prefer existing occurred_at after parity/coverage check; retain raw source locally. |
| detail.timeZoneUnitDTO.timeZone | 83/83 recognized by Intl.DateTimeFormat | Internal timezone candidate; valid identifier does not prove correct offset for an individual event. |
| health.bodyBatteryActivityEventList[].activityId | 78/78 eligible owner-bound references found | Candidate scoped join, not numeric aggregation, no raw account identifier; test authorization and missing references. |
| fitness.sport | 7/7 generic-running candidate agreements; no cycling evidence | Do not assume generic always means running. Keep existing source distinction, validate cycling and vocabulary separately. |
| sleep.sleepScores.{awakeCount,deepPercentage,lightPercentage,overall,remPercentage,restlessness,stress,totalDuration}.qualifierKey | 8 paths x58 strings, 464/464 match candidate enum | Candidate closed enum EXCELLENT/GOOD/FAIR/POOR, unknown becomes null and triggers review; do not infer numeric thresholds or full provider vocabulary. |

## Local-clock redundancy
Ten local timestamp paths had 5,654 paired GMT observations; 5,653 satisfy the collector's plausible quarter-hour offset check. One heart.endTimestampLocal observation fails this heuristic (75/76 pass). This is not a proof of correct timezone or a diagnosis of bad data. Preserve recorded date and explicit UTC; do not append Z to wall clocks or silently repair the exception. HRV creation time (70 wall-clock-like observations, no explicit offset) remains unresolved.

## Numeric evidence
All 41 numeric paths contained finite values; no negatives were reported. Counts do not establish units, sentinel semantics or scale.

| Path | Count | Zero | Integer |
|---|---:|---:|---:|
| activity.activityType.parentTypeId |83|0|83|
| activity.activityType.typeId |83|0|83|
| activity.avgStrideLength |38|0|0|
| activity.avgStrokeDistance |6|6|6|
| activity.avgVerticalOscillation |37|0|1|
| activity.beginTimestamp |83|0|83|
| activity.eventType.typeId |83|0|83|
| activity.maxDoubleCadence |38|0|38|
| activity.minActivityLapDuration |83|1|3|
| activity.powerTimeInZone_1 |37|16|17|
| activity.powerTimeInZone_2 |37|20|21|
| activity.powerTimeInZone_3 |37|25|26|
| activity.powerTimeInZone_4 |37|29|32|
| activity.powerTimeInZone_5 |37|31|34|
| activity.splitSummaries[].avgStepFrequency |131|9|16|
| activity.splitSummaries[].avgStepLength |96|0|0|
| activity.splitSummaries[].verticalOscillation |101|0|2|
| activity.sportTypeId |83|0|83|
| activity.summarizedExerciseSets[].maxWeight |33|33|33|
| activity.summarizedExerciseSets[].volume |33|33|33|
| detail.activityTypeDTO.parentTypeId |83|0|83|
| detail.activityTypeDTO.typeId |83|0|83|
| detail.eventTypeDTO.typeId |83|0|83|
| detail.splitSummaries[].avgForce |130|130|130|
| detail.splitSummaries[].avgStepFrequency |131|9|16|
| detail.splitSummaries[].avgStepLength |96|0|0|
| detail.splitSummaries[].maxForce |130|130|130|
| detail.splitSummaries[].normalizedForce |119|119|119|
| detail.splitSummaries[].strideLength |122|19|20|
| detail.splitSummaries[].verticalOscillation |101|0|2|
| detail.summaryDTO.minActivityLapDuration |83|1|3|
| detail.summaryDTO.unitOfPoolLength.factor |6|0|6|
| detail.summaryDTO.unitOfPoolLength.unitId |6|0|6|
| health.bodyBatteryActivityEventList[].activityId |78|0|78|
| health.bodyBatteryActivityEventList[].timezoneOffset |186|0|186|
| sleep.sleepScores.restlessness.optimalEnd |58|0|58|
| sleep.sleepScores.restlessness.optimalStart |58|58|58|
| sleep.sleepScores.stress.optimalEnd |58|0|58|
| sleep.sleepScores.stress.optimalStart |58|58|58|
| sleep.sleepScores.totalDuration.optimalEnd |58|0|58|
| sleep.sleepScores.totalDuration.optimalStart |58|0|58|

Six measurement paths (stroke distance, exercise maxWeight/volume, split avgForce/maxForce/normalizedForce) have only zeros, 451 occurrences total. Preserve data; defer unit and zero-sentinel decisions pending meaningful observations or authoritative definition. Sleep lower reference bounds are distinct from measured values and may legitimately be zero. Do not equate zero with missing globally. Five power zones have positive observations but no usable FIT pairing in this audit; units/zone indexing remain unknown. Identical counts and zero distributions between activity and detail split fields and lap duration are not row-level equality proof. Taxonomy identifiers remain non-aggregatable codes, not metrics. Pool unit factor direction and timezone offset unit remain unverified.

## Categorical evidence
All observed non-time feedback and classification strings reported in the operator summary are code-like, not proof of an allowlisted vocabulary. Distinct counts do not supply definitions. Training effect: 12 aerobic / 3 anaerobic codes; split type: six; strength category: eight / subcategory: two; Body Battery event type: five / feedback type: 16 / short feedback: 21; HRV feedback: 12; sleep feedback: 20 / insight: 11 / personalized insight: 23. The six Sleep Need adjustment paths include a known NO_CHANGE candidate but other values remain unreviewed. Do not export unknown string values or add observed values automatically to a whitelist.

## Next action and acceptance
1. Keep all original 110 ledger statuses unchanged until evidence-based implementation or documented exclusion. This checkpoint does not replace SEMANTIC-REVIEW-1.2.md; it supplements its 110-path matrix.
2. Proceed with roadmap 1.3 review of the 524 excluded paths independently of unresolved units; identify any recoverable analytical fields and prioritize by use case.
3. Before inventory finalization, resolve remaining useful units/code definitions through authoritative schemas and targeted owner-local comparisons (same session/segment, known pool units, matched zones, verified offsets, coded vocabulary candidates). Local comparisons should return counts only. Unresolved paths must remain fail-closed or receive justified exclusions/deferred policy with future drift review; no blanket status promotion.
4. Implement supported projections, explicit units/provenance, scoped joins, enum allowlists and appropriate per-field operation rules in synthetic/disposable DB tests; rerun final owner-local shape audit. Provider permission and live scopes remain separate and ungranted.
5. No merge, deployment, migration, production mutation or Release Gate bypass. Final release blocked.
