# PostgreSQL data and metric contracts

Canonical schema is [Prisma](../../prisma/schema.prisma). The [audit inventory](../archive/architecture-v4/AUDIT_REPORT.md#postgresql-entities) identifies the entities. Checked-in [migrations](../../prisma/migrations) also define PostgreSQL-specific indexes and constraints. The connection is athlete scoped. Jobs use a dataset/subject key and fence, records use athlete/dataset/source key, raw archives add a revision hash, and FIT files deduplicate globally by SHA-256 with private links. Sample ordinal preserves coincident times and null readings.

| Layer | Contents / ownership |
|---|---|
| Raw provider artifacts | Archived revisions and original FIT bytes, including unknown fields. Highest sensitivity, owner only. |
| Normalized records | Typed dates, activity duration/distance, parent relationships, dataset keys and canonical JSON. Treat all person-linked records as private. |
| Decoded messages and samples | Original FIT fields and normalized sample rows. Display decimation keeps gaps and extrema; original views paginate full records. GPS and raw payload are owner-only. |
| Derived analytics | Reusable reader results and registry-defined numeric summaries. Grant scope and provider provenance follow the source. |
| Manual records | Race distance in m and time in s; InBody JSON stores validated device values by [field registry](../../src/features/body/fields.ts). Compare like devices, preserve recorded precision and display %-point differences where applicable. |

The [Garmin metric registry](../../src/features/garmin/metrics.ts) owns the identifiers, Persian and English labels, provider units and aggregation rules. Health/HRV/sleep/fitness and activity metrics keep source semantics. Durations use seconds, activity distance metres, speed m/s, HR bpm, HRV ms, energy kcal, elevation m, power W and cadence sport-specific cycles/steps/strokes per minute. Presentation converts running pace to min/km, swimming pace to min/100 m, cycling speed to km/h. Signed FIT series values (such as temperature) are valid for finite values. Missing and invalid readings stay null; measured zero is retained. Unit variants from provider-specific fields (such as pool length, raw FIT dynamics, or estimates) require confirmed metadata before conversion. Presentation rounding does not change stored data.

Independent sessions exclude child segments from duration and distance totals. Daily energy snapshots are revisions of the same day. Provider-reported training effect/HRV weekly values retain their own windows; do not sum them into a synthetic score. Dated summaries show source dates; Today marks condition observations older than one day. The specialist sync status uses the last successful job and a two-interval stale threshold.

UTC timestamps describe instants, date-only records use Gregorian dates, and UI calendar periods use Asia/Tehran and Persian display. Week boundaries are Saturday–Friday. Keep provider local dates for activity grouping and retain the original local time for travel context. Sleep uses Garmin’s supplied calendar date and recorded start/end instants, including overnight sleep. Never infer offsets for historic travel from the athlete’s present timezone.
