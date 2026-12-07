# Current product scope

Athlete OS is a private Persian RTL, mobile-first workspace for the athlete and accounts the athlete authorizes. Accounts are operator-created. The five destinations are Today, Activities, Health and Recovery, Progress, and More. V3 establishes the approved interface and legacy route compatibility. [Approved V3 delivery](../archive/redesign-v3/DELIVERY.md)

| Area | Implemented behavior |
|---|---|
| Today | Chart-free briefing with dated condition metrics, completed-activity totals for the Tehran week, latest activity, separate VO₂ Max, body summary, and one featured competition. |
| Activities | Search, sport/type and date filters, history and detail for running, cycling, swimming, strength, multisport and other Garmin activities. Recorded laps, sets, zones, and FIT charts/complete sample paging where available. Owner-only GPS, raw records and FIT download. |
| Health and Recovery | Independent permissions for health and recovery behind one hub. Sleep, HRV, heart rate, energy, stress, movement and respiration show available measurements and source/freshness cues. |
| Progress and body | Running and cycling VO₂ Max, recorded lactate threshold/training load, dated trends and InBody entry/history/comparison with device-aware semantics. |
| Competitions | Athlete and assigned Coach can manage planned races, registration and results. Calendar-based countdown and one valid primary goal per athlete. |
| Settings and installation | Account/password, managed Coach/Viewer grants, owner Garmin connection, install help and public offline fallback. |
| Garmin | Official Garmin Personal API ingestion, historical cursor recovery, raw archive and FIT retention, scheduled or operator execution. |

See the [authorization matrix](../security/SECURITY_MODEL.md) for role boundaries. The [December 2 scope decision](../archive/SCOPE-20261202.md) retired the weekly training planner and Workout Builder. Weekly summaries from already-recorded activities remain in scope. Nutrition, additional wearables, public signup and billing remain outside the current product. V5 explicitly approves a read-only analytical integration API for the existing external MCP bridge; no new MCP server or AI-generated training planner is in scope. All real-data scopes default to disabled. [Integration contract](../integrations/AI_INTEGRATION.md). Historical design references remain in the [archive](../archive/README.md).
