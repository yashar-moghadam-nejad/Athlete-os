# Integration API V2 consumer contract

Use HTTPS and `Authorization: Bearer aos_v2_…` for every request. Obtain a credential with the exact dataset grants needed. Keep it outside prompts, output, URLs and logs. A V1 credential cannot authenticate here. A synthetic credential is suitable for the next MCP integration phase. Live data requires the owner's scopes and consent plus the operator setting `INTEGRATION_V2_LIVE_ENABLED=true`. These routes use `Cache-Control: private, no-store`.

All paths are relative to `/api/integration/v2`. POST requests use `Content-Type: application/json`.

| Path | Usage |
|---|---|
| GET /status | Check version, mode, source, Tehran time zone, permitted datasets and active limits. |
| GET /datasets | Scope-filtered dataset definitions and registered series names. |
| GET /datasets/{dataset} | List field names, types, units, provenance paths, retrieval, availability, operators and aggregation constraints. Use `?series=NAME` to describe a specific series. |
| GET /coverage | Check reviewed source inventory counts. `production_verified=false` means production coverage remains unverified. |
| GET /catalog | Discover athlete-scoped exact provider activity codes and family hierarchy, with an optional `cursor`. |
| POST /query | Read an inclusive date range for a registered dataset and project named fields or compute bounded statistics. |
| POST /series | Read one registered series from a dated source, activity or FIT file. |

## Record queries

```json
{
  "dataset": "activity",
  "start_date": "2026-12-01",
  "end_date": "2026-12-07",
  "fields": ["activity_ref", "activity_type", "duration"],
  "filters": [{"field": "activity_type", "op": "eq", "value": "running"}],
  "limit": 40
}
```

Allowed filters are field-specific. Combine filters with AND. Query with `fields` or with `aggregations` such as `[{"op":"count"},{"op":"avg","field":"duration"}]`. Use only aggregations permitted by discovery. Count with a field counts non-null usable values and count without a field counts matching records. Numeric summaries skip missing and null values. Dense ranges return `range_too_dense`. Split the date range to lower candidate volume. For client merging, use per-part sum/count for an average where permitted. For multisport use the parent activity's `activity_ref` as `parent_ref` in an activity query. Resolve entity details with `activity_ref`. The two reference parameters are mutually exclusive.

## Sequences and relationships

1. Request `activity_ref` through the activity query. To discover files POST `{"dataset":"fit","series":"files","activity_ref":"…"}`. Keep rows where `available` is true.
2. Use the resulting `file_ref` in a request such as `{"dataset":"fit","series":"recordMesgs","file_ref":"…","fields":["heartRate","power","elapsed_ms"],"limit":256}`.
3. Request `sessionMesgs` for file-local sessions with separate ordinals. If the file supplies verified FIT session/lap indices, use those as file-local relationships. The FIT session ordinal does not identify a Garmin child activity.
4. For dated series such as `heart/heartRate`, `hrv/hrv`, or `sleep_context/nap`, supply `date` instead of a reference. Activity split series `detail/split` use `activity_ref`. The sleep context record can exist without a complete nightly sleep record. `target_date` is the next recommendation's date.

Ordinals identify file-local positions. Entity references are encrypted identifiers. A given activity can produce new encrypted reference strings in later requests. Pass the original reference back unchanged for an existing cursor. FIT elapsed time is relative to the earliest recorded timestamp in that series. Geographic points and device/location identifiers are absent.

## Pagination and availability

Read each row's `values` and `missing`, plus `units` and `provenance`. Numeric zero is measured. An explicit `null` is present without a usable value. Entries in `missing` were absent or invalid for the declared type. Excluded and unregistered fields are rejected on projection. Series `availability` distinguishes unavailable sources, no linked files, sources with no samples and available samples. An empty date result does not imply a measured zero. Today may be provisional. Future dates are valid for schedules and recommendation targets. Future completed observations return HTTP 422.

When `partial=true`, send the same request with the returned `next_cursor`. Even a filtered page with no rows can have a continuation. Stop at `next_cursor=null`. Cursor identity binds to the request, athlete and source mode, and its lifetime is 15 minutes. A cursor is a resume position and underlying sync records may change between calls. Use cursors serially for heavy work.

Read the effective caps from status. Current bounds include 90 inclusive days, 100 record rows, 1,000 sample rows, 40 projected fields, 512 KiB responses, one heavy request per web process and 30 requests per minute per credential. The byte-budget planner can reduce page size and supply continuation. Send narrower queries in response to HTTP 413. Use bounded backoff on HTTP 429 and 503. Check scope for HTTP 403, endpoint/dataset/series for 404, and auth for 401. Errors have the form `{"error":{"code":"…"}}`.

MCP deployment and configuration are a subsequent phase. Validate the complete consumer flow with synthetic mode before connecting live data.
