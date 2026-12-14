# Activity detail and metric discoverability

Garmin exact type keys are open-ended. `adapters.mjs:60–74,113–128,188–194` classifies by ordered regex, retains exact keys and ingests the catalog. `activity-read.ts:27–60` populates exact filters from records. The browser evidence lists the executed type fixtures. Live catalog and real device-specific fields are outside the synthetic audit. The application allows provider records beyond the localized set.

| Group | Cases in the synthetic matrix | Default and specialist UX |
|---|---|---|
| Running | Outdoor, treadmill, track, trail, indoor | Duration, km, pace and HR when present. Running dynamics and ascent are disclosures. Treadmill shares run-level assumptions. |
| Cycling | Generic, indoor, road, mountain, gravel | Duration, km, speed, average power and HR when present; cadence and power depth in a separate section. Source and device govern recorded values. |
| Swimming | Generic, pool, open water | Duration, metres, per-100m pace, SWOLF and HR if recorded. Pool/stroke metrics expand below; idle lengths lack an explicit rest label in the generic table. |
| Gym | Strength, yoga, Pilates, HIIT, elliptical | Summary uses available set/repetition or kcal data. Strength has a detailed sets table one click away. Other gym variants fall back to available values. |
| Multisport | Multisport, triathlon, duathlon, swimrun, transition | Parent can show recorded child order and links; individual types and sessions retain identity. Generic summary precedes related legs. |
| Outdoor | Walking, hiking, golf | Duration/distance/heart fallback. Ascent where present is a disclosure. |
| Winter, water and diving | Resort ski, indoor rowing, paddle, scuba | Generic fallback, with recorded altitude, depth and stroke fields in disclosures. Depth and bottom time are not immediate. |
| Team, racket, motor, other and absent | Soccer, tennis, automotive, motorcycling (current classifier routes this synthetic exact key to cycling), catalog-only, null type | Exact key fallback where present. Conditional generic summary. Owner raw tier preserves unknown fields. |

## Metric discoverability

Counts are activations from default detail, excluding scroll. Only present source values render. All remaining recorded registry keys are mapped by the groups in `activities.tsx:303–320` and available in authorized source views as applicable.

| Metric | Sport | Current location | Activations | Visibility / issue | Recommended location |
|---|---|---|---:|---|---|
| Distance, duration, pace, mean HR | Running | Summary tiles | 0 | Visible, pace `min/km` | Keep and lead with clear exact type |
| Distance and pace provenance | Treadmill | Summary values and owner raw | 0 for value, 1–3 for source | The default view gives no provenance of distance and pace | Place known provenance or explicit source ambiguity by the metric |
| Cadence, stride, contact time, oscillation, ratio and balance | Running | Running Dynamics disclosure | 1 + scroll | Recorded values behind one technical label | Cadence near run essentials if validated. Keep rest in a named specialist group. |
| Grade-adjusted speed, moving elapsed time and max speed | Run and any recording | Timing and speed disclosure | 1 + scroll | Moving, elapsed and recorded pace use related labels | Sport-relevant performance group |
| Elevation gain and loss, vertical speed | Trail, hiking, MTB, winter | Altitude and depth disclosure | 1 + scroll | Generic group combines different use cases | Visible high-priority elevation where material |
| Avg speed and avg power | Cycling | Summary tiles | 0 | `km/h` and `W` | Keep and add accurate indoor source cues when available |
| Cadence, max/normalized power, IF, TSS, work, seated/standing | Cycling | Power and pedaling disclosure | 1 + scroll | Present only when recorded | Put cadence or normalized power near Performance where relevant |
| Distance, duration, per-100m pace and SWOLF | Pool | Summary | 0 | Direct; SWOLF uses English abbreviation | Keep and link SWOLF explanation |
| Pool length, active lengths, strokes, average/max stroke cadence and distance | Pool/open water/row | Swimming, stroke and paddle disclosure | 1 + scroll | Shared heading | Lead with pool lengths for pool, stroke/distance context for open water or paddle |
| Active pool length and idle duration | Pool | Laps and Sets tab | 1 + scroll | Idle type label missing from standard row | Label recorded idle as rest and distinguish from active lengths |
| Total sets, repeats, kcal | Strength | Summary tiles | 0 | Totals visible when present | Keep |
| Set category, repetitions, weight and rest duration | Strength | Laps and Sets tab | 1 | Recorded units kg/s and original category string visible | Preserve one-step access, use strength-specific wording |
| Child legs and transition order | Brick/multisport | Related sections, FIT sessions under Laps | 0 + scroll for links, 1 + scroll for FIT table | Order based on child metadata when recorded | Elevate leg list and transitions |
| HR trace, cadence, pace/speed, other FIT channels | Any supported source | Charts tab | 1 | Available known channels render in registry order | Put sport-relevant series first, retain interactive source inspection |
| HR/power zone times and FIT boundaries | Supported sports | Effort tab and optional FIT disclosure | 1 or 2 | Stored zones, no recomputation from current account settings | Keep recorded source and distinguish boundaries from duration |
| Avg/max/min HR, training effect and labels, load, threshold HR | Any recording | HR and Training Effect disclosure | 1 + scroll | Avg HR already appears in summary | Display a decision-relevant subset and keep full detail |
| Depth and bottom time | Diving | Altitude and depth disclosure | 1 + scroll | Key diving facts absent from initial group summary | Show in diving essentials when recorded |
| Energy, temperature, hydration estimate, perceived effort, feel, stress change | Any recording | Energy, context and perception disclosure | 1 + scroll | Secondary and heterogeneous fields | Keep accessible behind recognized secondary terms |
| Original Garmin/FIT, recognized/unknown values | Owner | Raw → source → nested values or search; download adjacent | 1–3+ | Separate source tier. Paged original sample table preserves authorized values. | Preserve role policy, search, precision and downloads |

Source: `activities.tsx:39–54` summary; `:194–220` tabs; `:235–250` charts and paging; `:252–267` laps; `:268–279` effort; `:280–299` raw; `:303–325` registry groups and generic lap table; `:141–153` sets.
