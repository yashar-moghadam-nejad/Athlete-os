# Source reconciliation

Scope includes the staging source, installed provider SDK and the exact historical path/type evidence retained by PR #82. The December 10 counts and the older field ledger apply to their observed snapshots. [Historical crosswalk and current inventory procedure](PRODUCTION-INVENTORY.md)

| Source | Producer and access path | Semantics and scope |
|---|---|---|
| Garmin activity and detail | `adapters.mjs:activity` and worker `persist/queueDetails`. Exact key `(athleteId,dataset,sourceKey)`. Date and type prefix indexes support bounded history. | Same subject across the two datasets, separate canonical rows. Activity list includes children. Provider parent is explicit, detail metadata can additionally order children. Group/family is derived from the app's taxonomy. |
| Activity catalog | `requestFor(catalog)`, normalized key is the provider's type code, with no date. | Use the athlete-scoped catalog and stored canonical type codes. Parent taxonomy is distinct from activity-instance parentage. |
| Health | Daily adapter uses calendarDate for both key and date. Canonical and archive may differ due to merge/provenance semantics. | displayName is an account/person label and lastSyncTimestampGMT is provider sync bookkeeping. Both are excluded. Compare only date-valid rows, mark today provisional and future days unavailable as observations. |
| Heart | Date string or calendarDate.localDate. Dataset key is the day. Source descriptor keys choose timestamp and heart columns. | Indexed sample ordinal is original tuple index. A valid time with missing heart value can still exist in Samples. Invalid timestamps are not stored. Do not equate total rows with numeric measurement count. |
| HRV | Day from hrvSummary.calendarDate or requested cursor day. Empty bytes are no observations. | hrvReadings preserve source order and original indices. HRV measurement is milliseconds, gaps stay gaps. |
| Fitness | One record per generic or cycling calendar-day observation. | Generic is a provider code. Repository prefers positive precise VO₂ max and falls back to nominal. A generic observation alone cannot identify the originating activity. |
| Sleep | Full record by sleep ID. With no ID, a metadata-only response archives the payload and normally emits no canonical row. | Preserve auxiliary data by source day in an independent dataset. Next sleep need is a recommendation with its own next-day target. Never materialize it as completed sleep. |
| FIT | `saveFiles` persists per-athlete activity-to-file links, then canonical FIT with `activityId + ":" + hash`. The latter need not have a date. | Select link and canonical record within the credential athlete. Sample PK prefix is athlete/dataset/composite source/series. FIT `value` is null by design, data reside in attributes. Session records are repeated, with session ordinal and explicit FIT fields usable where verified. Never infer a one-to-one join to activity children. |
| FIT numeric series | SDK 21.223.0 `decoder.js` falls back to a stringified global message number when the profile lookup misses and includeUnknownData is enabled. | All 16 listed numeric groups are absent from this profile's messages and enum. 233 and 534 remain quarantined. No inferred meaning, unit or placeholder projections. |
| Archives and bytes | Archive PK athlete/dataset/source/hash. FIT file bytes are deduplicated by hash. | No request-path archive byte or FIT decoding. Date-specific sleep repair belongs in an operator job. Source hashes, provider IDs, database keys and device identities stay internal. |
| Body and races | Indexed by athlete and local test/race date. | Body measurement inventory uses the paper schema and entry validation. Device/clinic/free text may carry identifying data. Race URL, location and titles can reveal location and are excluded from V2. Planned race dates are permitted. |

Provider/parser anchors are the Garmin [FIT Protocol](https://developer.garmin.com/fit/protocol/), the installed profile and decoder, and the repository's [Garmin capability inventory](../integrations/GARMIN-CAPABILITIES.md). Analogous community DTOs are secondary evidence for sleep, pending review against an authoritative schema or sanitized owner-supplied path/type/units evidence.

## Open reconciliation items

- Heart baseline fixtures exercise both date shapes, descriptor ordering and measured values. The reported replacement total of 49,253 has not been independently reconciled in production.
- FIT integrity evidence supplied by the owner concerns stored decoded messages versus Samples. There is no independent byte-for-byte production decode evidence. The SDK test can exercise a separately encoded fictional FIT activity.
- The archived sleep shortfall and future Health row are historical findings from SPEC.md. Baseline tests reflect current source behavior, not recovery of those rows.
- Exact production paths, array entry types, profile extensions and shape counts require a sanitized manifest. The registry must fail closed for newly discovered paths. Source/fixture coverage can be verified without a production query.
