# Roadmap 2.2 — owner-local evidence and bounded running alias implementation

Date: 2026-12-08. Reviewed head f0e03687ae3f6dec885d77cbaa8fc59c0c078ca2. Collector script blob 8a0386b2e5e8c36dedcb5d7cb469a689502b8433. Operator reported integrity verification and 12 self-tests passed. Complete read-only scan of 516 records (83 activity, 83 detail, 7 fitness, 343 health), zero invalid/oversized records. Report SHA-256 supplied by operator c96f8d61afa6340de5eb19e7fa1cca204f198e8f159192df48b2aba8fdaf6bf1, not independently recomputed. No raw payload values or identifiers included.

| Running alias | All candidate-present | Running positive exact Detail pairs | Running single-session FIT matches within 2% | Other sport group candidate-present |
|---|---:|---:|---:|---:|
| avgStrideLength |38|36/36|36/36 (5 exact scaled)|2|
| avgVerticalOscillation |37|36/36|36/36 (3 exact scaled)|1|
| maxDoubleCadence |38|36/36|36/36 (24 exact scaled)|2|

Canonical fields absent in every candidate-present Activity Summary. Detail exact equality and independent FIT scale evidence support a bounded alias in top-level running activity summaries. Same units as existing API (cm, cm, steps/min); no additional scaling. FIT comparator factors 10, 10, 0.5 respectively are only comparisons. Nonrunning/child/unknown groups never use fallback. Canonical numeric fields retain precedence including zero; malformed present canonical values return null rather than triggering fallback. Alias positive numeric only; no extrapolation to split fields or other sports. No new API field, scope or dataset. Existing Detail projection unchanged. Tested through new disposable DB fixture assertions; CI pending. No production query, replay or data mutation. Future observations may differ; re-audit against final contract.

beginTimestamp: 83/83 exact milliseconds against occurredAt, startTimeGMT and Detail occurredAt. Exclude redundant raw field, retain original data and existing UTC fields; future drift requires re-review.

Remaining conditional candidates:
- Timezone: 83 recognized, 83/83 start wall-clock matches to second, end pairs unavailable for all 83. Not approved for external exposure; keep pending.
- Fitness sport: seven exact RUNNING generic observations, no cycling observations; keep pending, do not claim universal generic semantics.
- Body Battery: 186 events, 108 missing references, 78 valid and unique, all 78 same-owner matches. Same-owner presence alone does not grant cross-dataset authorization. Keep pending until scoped opaque reference design is approved and tested.

Three existing projection mappings added, one raw redundancy excluded. 88 pending paths remain. Registry/source definitions updated; OpenAPI query fields unchanged because no field IDs or operations changed. Portable shape classifier rebuilt and round-trip checked for all 3,584 paths. Inventory runtime-preview, actual audit evidence pending, contract blob 8798abb11d102066cca07e18c449d58a5ec46fc0. All V5/live permission/release gate constraints unchanged. New tests have not run at authoring.
