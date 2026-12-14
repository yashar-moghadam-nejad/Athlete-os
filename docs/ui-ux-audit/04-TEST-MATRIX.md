# User journey test matrix

Primary execution summary: 8 PARTIAL, 25 PASS, 2 FAIL. WebKit D06 is PARTIAL independently. PASS is scoped to the written example and supplied fixture.

| ID | Scenario and target | Chromium mobile | Chromium desktop | WebKit mobile | Evidence |
|---|---|---|---|---|---|
| A01 | Understand recovery on first open. Open-screen visibility and comprehension in 10 seconds. | PARTIAL | PARTIAL | PARTIAL | 4/4 complete metric tiles in the first screen; 10-second comprehension is untested with participants. |
| A02 | Review last night’s sleep quality and duration. At most one interaction from Today. | PASS | PASS | PASS | Recorded score and duration available on Today or via one direct sleep link. |
| A03 | Review HRV and personal baseline. At most two interactions. | PASS | PASS | PASS | The recorded baseline bounds and HRV summary are reachable in one dashboard activation. |
| A04 | Review resting HR, stress and energy. At most one interaction. | PASS | PASS | PASS | Resting HR and stress on Today; total energy shown in one step on Health overview. Energy detail is two steps. |
| A05 | Review seven-day trends. At most three interactions. | PASS | PASS | PASS | Metric-specific weekly chart available in two activations. Consolidated trends are a separate design option. |
| A06 | Detect stale data. Visible date and clear stale or sync cue. | PASS | PASS | PASS | Three-day-old observations show their Jalali day and a stale label, separately from the owner sync warning. |
| B01 | Open latest workout. At most one activation once the entry is located. | PASS | PASS | PASS | Latest recorded workout opens in one activation; dashboard placement is evaluated separately. |
| B02 | Review outdoor run. Prioritize key running metrics. | PASS | PASS | PASS | Distance, duration, pace and HR are immediate summary tiles; recorded cadence is one disclosure away. |
| B03 | Review treadmill workout. Exact type and source-aware distance/pace. | PARTIAL | PARTIAL | PARTIAL | Exact treadmill identity and running units are visible; the summary gives no distance/speed provenance or calibration context. |
| B04 | Review swim and recorded rest. Swim metrics and idle labeling when sourced. | FAIL | FAIL | FAIL | A 45-second FIT idle pool length appears as a regular row without a rest label; SWOLF and lap lengths are reachable. |
| B05 | Review cycling. Prioritize key cycling measurements. | PASS | PASS | PASS | Ride speed and average power are immediate; cadence and normalized power are one disclosure away when recorded. |
| B06 | Review strength. Reach recorded sets and reps directly. | PASS | PASS | PASS | Totals on the opening summary and the recorded repetitions table one tab away. |
| B07 | Review Brick or multisport. Understand leg and transition relationship. | PASS | PASS | PASS | Parent lists bike, transition and run in recorded order. Child links return to parent. |
| B08 | Review HR chart and zones. At most two activation steps. | PASS | PASS | PASS | Chart and recorded HR zone values via adjacent tabs; two activations to inspect both. Chart point control works with keyboard. |
| B09 | Find history on a known date. 15-second unaided human target. | PARTIAL | PARTIAL | PARTIAL | Exact Jalali date filter found the fixture. The 15-second unaided human target needs participants. |
| B10 | Access specialist and original source. Keep source depth without burdening summary. | PASS | PASS | PASS | Owner raw tab in one activation; detailed original fields in two and FIT download available. Raw JSON is out of the default summary. |
| B11 | Return to filtered history. Preserve filters, page and applicable position. | PARTIAL | PARTIAL | PARTIAL | Group, type and page preserved; explicit return changed scroll from 1685 to 0 CSS px. |
| C01 | Register new InBody report. Clear entry without unnecessary repetition. | PARTIAL | PARTIAL | PARTIAL | Synthetic record saved after field validation and recovery; three visible optional stages follow entry of the required fields, with a direct numbered step shortcut. |
| C02 | Compare latest and prior month. At most two actions from Body. | PASS | PASS | PASS | One click opens a comparison defaulted to the latest two reports. Both are same-device and a month apart in the fixture. |
| C03 | Review weight, muscle and fat trends. Readable and comparable historical chart. | PASS | PASS | PASS | Weight, skeletal muscle and fat trend charts are available one tab away, filtered by selected device. |
| C04 | Review segmental analysis. At most two actions. | PASS | PASS | PASS | Segmental map and list one disclosure away; switch to fat in the second activation. |
| C05 | Correct a report safely. Save an edit and preserve unaffected values. | PASS | PASS | PASS | History edit changes weight and keeps SMM; a destructive confirmation appears and Escape leaves the record intact. |
| C06 | Compare different devices carefully. Show sources and comparability limits. | PASS | PASS | PASS | Different devices are named, comparable raw entries are shown and change calculations are suppressed with a written explanation. |
| D01 | Navigate between primary destinations. At most one interaction. | PASS | PASS | PASS | Each of the five destinations opens from the persistent navigation in one activation. |
| D02 | Read ordinary dates. Consistent Jalali presentation. | FAIL | FAIL | FAIL | Jalali detail header and Gregorian local-source timestamp both appear in the ordinary summary; the latter includes a source label but is outside the raw tab. |
| D03 | Use important actions one-handed. Usable primary mobile controls. | PARTIAL | NOT APPLICABLE | PARTIAL | Bottom navigation targets are at least 44 CSS px high. The latest workout top is y=970; reach and grip need physical-device testing. |
| D04 | Distinguish information via hierarchy and color. Meaningful differentiation with other cues. | PARTIAL | PARTIAL | PARTIAL | Activity history renders 5 computed icon colors in the first page. Dashboard health icon colors share one style; human recognition and hierarchy ratings remain expert judgment. |
| D05 | Review charts on small screens. No chart clipping or document overflow. | PASS | PASS | PASS | FIT chart is visible and the document has no unintended horizontal overflow at this viewport. |
| D06 | Use slow or interrupted connectivity. Pending, error and recovery states. | PASS | PASS | PARTIAL | Delayed navigation shows pending feedback; offline protected navigation shows the public retry state and recovers online. |
| D07 | Interpret incomplete and zero Garmin data. Missing does not become zero. | PASS | PASS | PASS | A recorded zero is displayed as 0 kcal; missing FIT has an explicit unavailable state. |
| D08 | Use desktop layout. Make reasonable use of available space. | NOT APPLICABLE | PASS | NOT APPLICABLE | Desktop sidebar and side-by-side weekly/latest sections use the available width; recovery tiles fit above the fold. |
| E01 | Coach opens latest activity specialist view. Efficient access within scope. | PASS | PASS | PASS | Assigned Coach can reach authorized chart in two activations from Today, with owner source tab absent. |
| E02 | Coach reviews history. Efficient relevant historical access. | PASS | PASS | PASS | Coach with Activities grant opens running fitness history in two steps. |
| E03 | Viewer understands shared status. Readable, authorized summary. | PARTIAL | PARTIAL | PARTIAL | Read-only briefing and authorized progress visible; comprehension by a family viewer needs validation. |
| E04 | Viewer tries editing or administration. UI absent and server rejects unauthorized operations. | PASS | PASS | PASS | Body entry form and Garmin administration absent; ungranted race and owner FIT requests are rejected. Direct mutation coverage comes from repository Viewer HTTP suite. |

## Additional checks

| ID | Check | Status | Evidence |
|---|---|---|---|
| DA01 | Latest workout visible in Today’s first mobile screen | FAIL mobile, PASS desktop | 0/3 mobile widths in either engine; 2/2 Chromium desktop widths. |
| S01 | HTML RTL and resized layout | PASS for checked viewports | 135 Chromium and 81 WebKit records. No document-level horizontal overflow; 320 CSS px stress check on Sleep. |
| S02 | 200% root text size stress on Sleep | PASS for document width only | Both headless engines had no page overflow at 320 or 390 on the exercised chart page. |
| S03 | Mobile safe areas, OS text scaling and saturation | NOT TESTED | Emulation, CSS safe-area rules and fixed-bar dimensions documented. |
| S04 | Existing app web errors, loading and retry | PASS Chromium; PARTIAL WebKit offline | Database read failure shows redacted retry and succeeds after recovery in Chromium. WebKit delayed feedback worked, offline returned internal browser error. |
| S05 | Access by share deep link, history back-forward and refresh | PASS | Canonical detail redirect and retained health range. Existing HTTP suite performs additional role paths. |
| S06 | Calendar / Jalali boundaries, digits, range, day and week | PASS unit | 17 tests from calendar, Body and redesign suites combined. |
| S07 | Body edit validation and delete confirmation | PASS | Weight edit/version check, preserved SMM, cancel via Escape. |
| S08 | WCAG 2.2 automated and selected interactions | PARTIAL | 30 audit axe scans, keyboard skip/chart/Escape. Native screen reader and full conformance untested. |
| S09 | All currently seeded activity groups / exact variants | PASS for fixtures, live type catalog NOT TESTED | 36 type fixtures across all 13 presentation groups in both engines. Some cases with no fields use fallback. |
| S10 | Athlete and Viewer human comprehension and completion times | NOT TESTED | A01, B09, D03, D04 and E03 retain appropriate partial outcomes. |
| S11 | Optional Body `prevDate` label and empty Effort | PASS for reproducing observations | Gregorian parser and `YYYY-MM-DD` label recorded; empty zone panel shows no explicit absence message. |
| S12 | Generic fallback and catalog collection semantics | PASS for reproduction | Unknown synthetic catalog ID is readable on history but raw key repeats on detail. |

See [browser evidence](evidence/browser-results.json), [WebKit evidence](evidence/webkit-results.json), and [machine-readable status](test-results.json).
