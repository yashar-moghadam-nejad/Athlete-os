# Issue register

Severity reflects impact. Confidence reflects the evidence. Frequencies are conditional on the displayed states, with no estimate of production prevalence.

## UX-001 — Mobile Today buries the latest workout

| Field | Detail |
|---|---|
| Severity / confidence | P1 / Confirmed |
| Role | Athlete, Coach with Activities |
| Route | /dashboard |
| Device | 360/390/430 Chromium and WebKit, desktop comparison |
| Scenarios | B01, D03, DA01 |
| Current behavior | Latest workout follows the weekly summary, off the first screen in every tested mobile viewport. |
| Expected behavior | See a recognizable latest workout entry after the morning metrics, before the weekly summary. |
| Reproduction | Open Today with populated recovery, weekly sports totals and a latest workout; note the fold before scrolling. |
| Evidence | Browser geometry: Card top 970 CSS px in Chromium vs usable height 712/775/863; WebKit top 961. Chromium desktop card top 434. |
| Screenshot | [chromium-today-390.png](evidence/screenshots/chromium-today-390.png) |
| Source anchors | src/features/garmin/dashboard.tsx:21–35; src/app/globals.css:215,250 |
| Impact | Repeated post-workout search; direct single activation still available after scrolling. |
| Frequency | Each mobile Today visit with enough recorded sports to reproduce the week panel. |
| Root cause | Weekly section precedes the latest activity in DOM and mobile stacks the sections. |
| Correction | Prioritize a compact, descriptive latest workout link directly after recovery. |
| Alternative | Put a small latest workout action beside the recovery heading while retaining the detailed card lower. |
| Measurable acceptance | At all three target widths, the latest activity entry is visible at initial scroll and opens in one activation. |
| Complexity | Medium |
| Expected benefit | Reduces repeated vertical search after exercise. |
| Dependencies | Existing Today data, responsive grouping. |
| Regression risk | Maintain desktop order and useful no-activity states. |

## UX-002 — Recorded swim rest is indistinguishable from an active length

| Field | Detail |
|---|---|
| Severity / confidence | P1 / Confirmed |
| Role | Athlete, authorized Coach |
| Route | /activities/702?tab=laps |
| Device | 390/1366 Chromium and 390 WebKit |
| Scenarios | B04 |
| Current behavior | A FIT length with lengthType idle and 45-second duration appears as a row with an unlabeled type. |
| Expected behavior | Expose recorded active versus idle, and distinguish missing type. |
| Reproduction | Open the synthetic pool workout, select Laps and Sets, and review the second pool-length row. |
| Evidence | Executed browser check with a synthetic FIT idle row on both engines. |
| Screenshot | [chromium-swim-rest-390.png](evidence/screenshots/chromium-swim-rest-390.png) |
| Source anchors | src/features/garmin/activities.tsx:252–267,323–325 |
| Impact | Athlete/coach can misread a recorded rest as another swimming interval. |
| Frequency | Every pool fixture or source record with idle length and no separate displayed stroke/sport label. |
| Root cause | Generic LapTable prints swimStroke or sport but ignores lengthType. |
| Correction | Label recorded idle as rest and retain its native time. |
| Alternative | Separate active/rest entries within the same chronological table. |
| Measurable acceptance | With active, idle, and missing-type fixtures, the 45-second idle is labeled while missing values remain unknown. |
| Complexity | Low–medium |
| Expected benefit | Makes pacing/rest review directly interpretable. |
| Dependencies | Normalized FIT lengths, existing date and units helpers. |
| Regression risk | Preserve active-length ordering, raw access and zero-value semantics. |

## UX-003 — Return to activity history resets the list position

| Field | Detail |
|---|---|
| Severity / confidence | P2 / Confirmed |
| Role | Athlete, authorized Coach and Viewer |
| Route | /activities/[id] → /activities |
| Device | 390 and 1366 Chromium; 390 WebKit |
| Scenarios | B11 |
| Current behavior | Explicit return preserves group, type and page, while scroll resets from 1685/1722 to zero in Chromium and from 1666 to zero in WebKit. |
| Expected behavior | Return to the selected card or equivalent position. |
| Reproduction | Open running page 2, scroll to the final result, open it and use the explicit return link. |
| Evidence | Browser scroll-position measurements and matched filtered query. |
| Screenshot | [chromium-activities-390.png](evidence/screenshots/chromium-activities-390.png) |
| Source anchors | src/features/garmin/activities.tsx:56–61,66–72,201–202,217 |
| Impact | Repeatedly rescans long pages during session comparison. |
| Frequency | Each explicit return from below-fold result; native back may behave differently. |
| Root cause | Return link encodes query context without a card anchor or scroll state. |
| Correction | Restore the last card anchor on explicit return. |
| Alternative | Use equivalent scroll restoration tied to the filtered URL. |
| Measurable acceptance | Return from page 2 keeps query and selected card within one card height of initial position. |
| Complexity | Medium |
| Expected benefit | Keeps the comparison workflow in context. |
| Dependencies | Pagination and existing navigation context. |
| Regression risk | Respect browser history policy and authorized routing. |

## UX-004 — Gregorian source timestamp is visible in the ordinary activity summary

| Field | Detail |
|---|---|
| Severity / confidence | P2 / Confirmed |
| Role | Athlete, Coach, Viewer with Activities |
| Route | /activities/[id] |
| Device | 390 and 1366 Chromium; 390 WebKit |
| Scenarios | D02 |
| Current behavior | Header is Jalali while Summary repeats labeled Gregorian source-local time. The numeric timestamp wraps on the phone screenshot. |
| Expected behavior | Ordinary date is consistently Jalali; keep raw source timestamp in existing authorized source inspection. |
| Reproduction | Open the fixture treadmill activity containing startTimeLocal. Compare header and Summary. |
| Evidence | Both engines showed a visible mixed-calendar example. |
| Screenshot | [chromium-treadmill-390.png](evidence/screenshots/chromium-treadmill-390.png) |
| Source anchors | src/features/garmin/activities.tsx:214–224; src/features/garmin/display.tsx:5–8 |
| Impact | Adds a calendar conversion step and duplicate time cue. |
| Frequency | Each activity with a populated local-source time. |
| Root cause | Normal summary prints raw startTimeLocal directly. |
| Correction | Render known observation time consistently and relocate duplicate raw literal to the owner source view. |
| Alternative | If source-local context is needed for a shared workflow, show an unambiguous localized form under existing grants. |
| Measurable acceptance | Ordinary summary exposes no ISO-style duplicate. Add Tehran midnight and raw-source equality fixtures. |
| Complexity | Low |
| Expected benefit | Restores date interpretation and avoids wrapped duplicate. |
| Dependencies | Calendar helpers, sharing policy. |
| Regression risk | Avoid changing source string or treating timezone-less time as UTC. |

## UX-005 — Treadmill pace and distance lack source context

| Field | Detail |
|---|---|
| Severity / confidence | P2 / Confirmed |
| Role | Athlete, authorized Coach |
| Route | /activities/701 |
| Device | 390/1366 Chromium and 390 WebKit |
| Scenarios | B03 |
| Current behavior | Exact treadmill type is recognized, but the pace/distance appear as ordinary run values with no source cue. |
| Expected behavior | Explain recorded versus estimated or unavailable provenance based on fields actually stored. |
| Reproduction | Open a treadmill fixture with averageSpeed and distance, then review the opening tiles and summary. |
| Evidence | Rendered identity and tiles verified; no acquisition mode or calibration evidence was assumed. |
| Screenshot | [chromium-treadmill-390.png](evidence/screenshots/chromium-treadmill-390.png) |
| Source anchors | src/features/garmin/activities.tsx:39–54,217–225 |
| Impact | Athlete has less context for evaluating treadmill sessions. |
| Frequency | Every treadmill summary with pace/distance and no displayed provenance. |
| Root cause | ActivitySummary keys the measurement layout by broad group and provides no metric-source cue. |
| Correction | Add a provenance cue from authorized fields, with a neutral unavailable state. |
| Alternative | Provide a brief explanation link in the treadmill summary. |
| Measurable acceptance | Speed, distance and pace keep values and units; only supported source/calibration facts appear. |
| Complexity | Medium |
| Expected benefit | Makes recorded performance easier to interpret with the coach. |
| Dependencies | Metric provenance inventory and exact type. |
| Regression risk | Avoid inferring watch accuracy or recalibration. |

## UX-006 — Pool lap table wraps short labels and duration on mobile

| Field | Detail |
|---|---|
| Severity / confidence | P2 / Confirmed |
| Role | Athlete, authorized Coach |
| Route | /activities/702?tab=laps |
| Device | 390px Chromium and WebKit sample |
| Scenarios | B04, D05 |
| Current behavior | The six-column table breaks short labels and times across lines. |
| Expected behavior | Keep the duration string and high-value labels intelligible at standard phone widths. |
| Reproduction | Scroll the synthetic laps tab to the pool-length table at 390px. |
| Evidence | Browser screenshot shows a wrapped duration and split short headers. |
| Screenshot | [chromium-swim-rest-390.png](evidence/screenshots/chromium-swim-rest-390.png) |
| Source anchors | src/features/garmin/activities.tsx:323–325; src/app/globals.css:145–147 |
| Impact | Harder to read a fast rest/active timeline and units; problem is within the table, with no document overflow. |
| Frequency | Dense table at phone widths with sufficient columns. |
| Root cause | Generic table height and wrapping inherit the panel text rules and all six columns share width. |
| Correction | Keep duration and units unbroken; prioritize readable Type/Time/Distance in the mobile table. |
| Alternative | Contained horizontal table with a visible cue and keyboard focus. |
| Measurable acceptance | At three target mobile widths, HH:mm:ss stays in a single line and all columns remain retrievable. |
| Complexity | Medium |
| Expected benefit | Reduces visual decoding during swim review. |
| Dependencies | Generic table component and CSS. |
| Regression risk | Retain all detail, header association and keyboard access. |

## UX-007 — Activity priority beyond the headline tiles is generic

| Field | Detail |
|---|---|
| Severity / confidence | P2 / Strongly supported |
| Role | Athlete, authorized Coach |
| Route | /activities/[id] |
| Device | 390/1366; all representative sports |
| Scenarios | B02–B08, B10 |
| Current behavior | Five standard owner tabs, broad metric-disclosure order and registry-ordered charts recur despite the source sport; diving depth and trail elevation remain collapsed. |
| Expected behavior | Surface sport-relevant analytical facts and the most likely next chart/table action first. |
| Reproduction | Compare the 390px run, trail, pool, gym, cycling and diving fixtures with recorded metrics. |
| Evidence | Browser fixture tiles/disclosures plus source-defined tab and metric order. |
| Screenshot | [chromium-running-390.png](evidence/screenshots/chromium-running-390.png) |
| Source anchors | src/features/garmin/activities.tsx:39–54,209–220,235–244,303–320 |
| Impact | Extra scanning for high-value metrics outside the global defaults. |
| Frequency | Most recorded exact sport types with useful specialist values beyond the opening tiles. |
| Root cause | Common group summary and available-field sections share one ordering. |
| Correction | Use exact type to prioritize existing links, sections and metrics. |
| Alternative | Start with user-tested sport labels for existing tabs. |
| Measurable acceptance | Fixture matrix shows high-priority metrics within their agreed interaction budget and unchanged raw-depth access. |
| Complexity | Medium–high |
| Expected benefit | Faster specialist review with full analytical depth. |
| Dependencies | Sport metric inventory; athlete and coach prioritization. |
| Regression risk | Do not remove metrics or reveal owner source data to shared roles. |

## UX-008 — Catalog label is lost between activity history and detail

| Field | Detail |
|---|---|
| Severity / confidence | P2 / Confirmed |
| Role | Athlete, authorized Coach and Viewer |
| Route | /activities → /activities/728 |
| Device | 390px Chromium and WebKit |
| Scenarios | B02–B10, D02 |
| Current behavior | History uses the catalog display label; detail repeats the unknown raw type key, even though a catalog label exists in the same fixture. |
| Expected behavior | Carry the available human-readable identity consistently across authorized contexts. |
| Reproduction | Filter history to audit_future_sport and open the result. Compare labels. |
| Evidence | Browser evidence supplementary.catalog stores both actual strings. |
| Screenshot | [chromium-activities-390.png](evidence/screenshots/chromium-activities-390.png) |
| Source anchors | src/features/garmin/activities.tsx:29–33,56–61,209–224; src/features/garmin/activity-read.ts:27–34 |
| Impact | Unfamiliar Garmin types become harder to recognize after navigating. |
| Frequency | Only nonlocalized exact keys with stored catalog labels. |
| Root cause | List readers supply catalog names; ActivityDetail calls its label helper without catalog names. |
| Correction | Resolve the catalog label on the detail read path and show raw key once in source context. |
| Alternative | Share one bounded type-label lookup for briefing and detail. |
| Measurable acceptance | Localized, unknown-catalog and missing keys have stable human labels and their exact keys remain retrievable. |
| Complexity | Low–medium |
| Expected benefit | Consistent sport recognition across list and detail. |
| Dependencies | Catalog reader and locale vocabulary. |
| Regression risk | Preserve exact filters and provider identity. |

## UX-009 — Optional previous Body report date silently expects Gregorian

| Field | Detail |
|---|---|
| Severity / confidence | P2 / Confirmed |
| Role | Athlete |
| Route | /body?tab=new |
| Device | Shared source, 390 interactive label check |
| Scenarios | C01, D02 |
| Current behavior | Previous report date is an ISO-shaped free-text field. The validator explicitly parses Gregorian even when the primary date uses Persian. |
| Expected behavior | Make calendar expectation explicit and accept Jalali by default without changing saved ISO values. |
| Reproduction | Enter optional section on step 5 and inspect Previous Date; see validator’s separate calendar rule. |
| Evidence | Static validation and interactive label/placeholder inventory. A real user misunderstanding is not measured. |
| Screenshot | [chromium-body-new-390.png](evidence/screenshots/chromium-body-new-390.png) |
| Source anchors | src/features/body/fields.ts:25; src/features/body/paper-form.tsx:104–110,119–121; src/features/body/entry-validation.ts:26–29 |
| Impact | Can cause validation friction when copying a previous report date in a Jalali workflow. |
| Frequency | When the optional prior-report date is used. |
| Root cause | Date fields have separate rules; prevDate selects Gregorian regardless of selected calendar. |
| Correction | Use a labeled Jalali conversion or explicit calendar control for the optional prior date. |
| Alternative | Retain explicit Gregorian entry with a clear example if approved. |
| Measurable acceptance | Equivalent date fixture in Persian and explicit Gregorian stores the same date; round-trip legacy values. |
| Complexity | Low–medium |
| Expected benefit | Fewer ambiguous dates during monthly reporting. |
| Dependencies | Date validation and previous report fields. |
| Regression risk | Keep past-before-current validation and unchanged database serialization. |

## UX-010 — Intensity tab does not explicitly say when recorded zones are unavailable

| Field | Detail |
|---|---|
| Severity / confidence | P2 / Confirmed |
| Role | Athlete, authorized Coach and Viewer |
| Route | /activities/790?tab=effort |
| Device | 390px, shared component |
| Scenarios | B08, D07 |
| Current behavior | An activity without zones shows the intensity heading and a note about current thresholds, with no data and no explicit unavailable text. |
| Expected behavior | Tell the reader that activity-specific zone information was not recorded or is unavailable. |
| Reproduction | Open the historic fixture with no detail/FIT zones and select Effort. |
| Evidence | Static Effort fragment and recorded empty intensity panel in browser evidence. |
| Screenshot | [chromium-heart-chart-390.png](evidence/screenshots/chromium-heart-chart-390.png) (general chart context only) |
| Source anchors | src/features/garmin/activities.tsx:268–279 |
| Impact | Can be mistaken for an unfinished or partially loaded chart. |
| Frequency | Any activity missing summary zones and FIT zone messages. |
| Root cause | Effort panel always renders the method note and conditionally renders zone values without an empty branch. |
| Correction | Add an explicit unavailable state while preserving recorded zeros and FIT data. |
| Alternative | If source state is known, distinguish not synchronized from unavailable. |
| Measurable acceptance | Missing/zero/recorded zones have distinct, readable states and no historical recomputation. |
| Complexity | Low |
| Expected benefit | Reduces backtracking and misinterpretation of blank sections. |
| Dependencies | Existing activity detail/source shape. |
| Regression risk | Do not infer physiological zones or duplicate computed metrics. |

## UX-011 — Body form completion is visually tied to the last optional step

| Field | Detail |
|---|---|
| Severity / confidence | P2 / Strongly supported |
| Role | Athlete |
| Route | /body?tab=new |
| Device | 390/1366 Chromium and 390 WebKit |
| Scenarios | C01 |
| Current behavior | Save is shown only on Impedance even though date/model/weight are required. The numbered step list lets the athlete jump there. |
| Expected behavior | Offer a clear review/save action once required data can be validated. |
| Reproduction | Open New, complete device/date/weight, then inspect available actions before the final step. |
| Evidence | Synthetic record saved by using the fifth-step shortcut; create/edit passed. |
| Screenshot | [chromium-body-new-390.png](evidence/screenshots/chromium-body-new-390.png) |
| Source anchors | src/features/body/paper-form.tsx:83–91,114,143–145 |
| Impact | Monthly entry presents optional steps as part of the linear path. |
| Frequency | Each new report, most relevant to people entering only required data. |
| Root cause | Footer displays Save only when step equals 4. |
| Correction | Offer an explicit review-and-save affordance once required fields are filled. |
| Alternative | Provide a skip-to-review action after body composition. |
| Measurable acceptance | Save a minimal synthetic report without stepping through all optional screens, and preserve draft values and field errors. |
| Complexity | Medium |
| Expected benefit | Less entry effort without losing specialist inputs. |
| Dependencies | Current form and validation actions. |
| Regression risk | Preserve client and server validation, step jump and protected edit semantics. |

## UX-012 — Date-only activity loses its heading date when the timestamp is absent

| Field | Detail |
|---|---|
| Severity / confidence | P2 / Hypothesis |
| Role | Athlete, authorized Coach and Viewer |
| Route | /activities/[id] |
| Device | Shared source; additional fixture needed for browser confirmation |
| Scenarios | D02 |
| Current behavior | The card falls back to row.date, while detail heading formatting uses only occurredAt. |
| Expected behavior | Use the available date-only record in the detail heading when an instant is absent. |
| Reproduction | Seed an activity with a valid date and null timestamp; open matching historical tile and detail. |
| Evidence | Static source comparison; prevalence and end-to-end rendering not measured. |
| Screenshot | — |
| Source anchors | src/features/garmin/activities.tsx:61,217 |
| Impact | The user may lose the date cue while reviewing imported historical data. |
| Frequency | Only date-only records. |
| Root cause | Detail heading lacks the list fallback in source. |
| Correction | Share a date-only fallback at display boundary. |
| Alternative | Provide a dated source line, with no guessed hour. |
| Measurable acceptance | Valid date-only fixture shows Jalali day and no invented timestamp. |
| Complexity | Low |
| Expected benefit | Better historical context if real date-only records exist. |
| Dependencies | Date-specific fixture. |
| Regression risk | Avoid wrong grouping for provider-local dates. |

## UX-013 — Health metric icons use one muted tint across categories

| Field | Detail |
|---|---|
| Severity / confidence | P3 / Requires human validation |
| Role | Athlete, Viewer |
| Route | /dashboard and /health |
| Device | 390/1366, shared CSS |
| Scenarios | D04 |
| Current behavior | Health tiles use the same icon tint, even though activity history uses five computed sport tints on the fixture page. |
| Expected behavior | Use restrained recognition cues where users benefit from them. |
| Reproduction | Compare the health tile icons and history sport icons side by side. |
| Evidence | Computed colors and owner report; recognition benefit requires participant validation. |
| Screenshot | [chromium-health-390.png](evidence/screenshots/chromium-health-390.png) |
| Source anchors | src/features/workspace/health.tsx:25–36; src/app/globals.css:208–209 |
| Impact | Possible scanning friction in a repeated daily task. |
| Frequency | On each Health overview and dashboard visit. |
| Root cause | Shared component supplies one icon style. |
| Correction | Prototype distinct icon accents for heart, sleep and recovery with stable labels. |
| Alternative | Test emphasizing icon shape and label weight without new colors. |
| Measurable acceptance | Compare correctly identified tiles and completion time, independently of color; maintain contrast. |
| Complexity | Low |
| Expected benefit | Potentially easier recognition without adding a new workflow. |
| Dependencies | Prototype and athlete/Viewer observation. |
| Regression risk | Protect semantic warning colors and non-color equivalents. |
