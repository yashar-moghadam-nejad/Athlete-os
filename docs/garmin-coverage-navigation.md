# Garmin coverage and historical navigation (#79)

## Navigation audit
- /activities and /garmin/activities share the same activity list reader. Default: all stored independent activities, 24 per page. Explicit date and sport filters remain available.
- Health and specialist pages use WellnessPage: today for health overview, current Persian month for specialist views.
- Recovery and sleep/HRV: current week for overview, month for specialists. Sleep summary keeps its existing range control.
- Fitness and training load: existing half-year/selected-month defaults retained. No change to dashboard briefing (today/this week).
- Common range selector exposes annual historical browsing for chart pages, with explicit selected dates and previous/next navigation. This is not an unlimited chart: 366-day custom range and existing row/byte budgets remain. All activities are truly unbounded in date but paginated.
- Individual activity details retain their list navigation context. No new menu or technical coverage card on analytics pages.

## Settings coverage
The existing owner-only Garmin settings groups stored datasets and metric-specific observations. Daily metrics count distinct observation dates; activity metrics count unique activity source keys across summary/detail. FIT raw and decoded counts use distinct linked activity IDs; dates come from activity records, not FIT record dates. Catalog is non-temporal. Zero numeric observations are included where consistent with existing display rules. VO2 max and threshold require positive measurements. Heart/HRV/nap timelines use valid persisted timestamped sample observations. Resting/min/max heart rate can use the heart dataset fallback. The metric registry follows current display definitions, not assumed Garmin fields. Body Battery is not advertised because the reviewed display registry has no such metric.

Successful fetch and completed processing are not evidence of full upstream history. No percentage or continuous date coverage is claimed. Failed coverage aggregation displays an explicit unavailable state, not zero coverage. Per-dataset job summaries include item jobs for FIT and detail. No raw payloads or sample arrays are returned by coverage queries.

## Validation
Added range navigation unit tests and HTTP fixtures spanning prior months and more than one activity page; checks default/explicit monthly filtering and settings-only coverage placement. Existing CI is required to validate SQL, permissions, browser layouts and regression behavior. Production deployment, screenshots, full route-by-route live verification and actual coverage values remain unverified at submission. No database migration, worker or provider changes.
