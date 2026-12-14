# Requirements for a separate redesign

| Requirement | Acceptance evidence | Trace |
|---|---|---|
| First mobile screen gives morning context and a visible latest-workout entry | In all three target emulations with realistic fresh/stale fixtures, show dated priority recovery values and a clearly identifiable latest link above the fixed navigation, or an explicit no-activity entry when empty. Activate it in one interaction. | A01, A06, B01, UX-001 |
| Sport-specific display preserves analytical depth | Pool distinguishes recorded rest and active lengths, and shows readable units. Treadmill keeps exact type and qualified distance/pace. Running and cycling retain primary metrics. Strength reaches sets in one step. Brick shows recorded legs and transitions. Use fixture cases for each group. | B02–B08, UX-002, UX-005, UX-006 |
| Restore navigation position | At 390×844, return to a visible selected activity or equivalent anchor from filtered page two. Assert page/group/type/search/range and position within one card. Cover browser back-forward and explicit return. | B09–B11, UX-003 |
| Jalali in ordinary presentation | Normal header/form/chart/report dates are Jalali by default with Tehran instants. Provider source-local and ISO values remain unaltered in source/transport. Cover Persian year, leap day, UTC boundary and both digit sets. | D02, UX-004, UX-009, UX-012 |
| Usable phone tables and chart labels | At 360/390/430, keep key values legible with numeric units and touch/keyboard chart inspection. Retest a 320 CSS px reflow width and 200% browser zoom where applicable. Use text/icons for meaning independent of color. | D03–D05, UX-006, UX-007, UX-008 |
| Fast safe body entry | Owner can enter date, device and weight, validate, review and save. Optional metrics remain available. Synthetic edit keeps unaffected values. Changed device shows a caveat and withholds unsupported deltas. | C01–C06, UX-011 |
| Role, provenance and absence preserved | Re-run Viewer and Coach grants and denied server operations, raw/FIT/GPS policy, recorded zero/absent cases, offline/online retry and stale partial sync. | A06, B10, D06–D07, E01–E04 |

No new readiness formula, Garmin data source, storage contract, planned training target or permission change is required. Validate desktop and both mobile engines plus physical iOS/Android and assisted navigation before making broad usability claims. The current audit supplies a baseline for those comparisons.
