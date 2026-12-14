# Current and proposed user journeys

| Role and goal | Observed baseline journey | Future path to validate | Regression condition |
|---|---|---|---|
| Athlete, morning recovery | Today has dated sleep, HRV, resting HR and stress. Tap a metric → detail → week. A separate owner status links to Garmin Settings. | Keep dated first-screen cues; make observation day and latest successful sync visually distinguishable and keep the short drill-down. | Three-day-old, missing and literal-zero records remain distinguishable. Personal baseline appears only when provided. |
| Athlete, after workout | Today → scroll below training-week summary on mobile → latest card → detail → Charts, Laps or Effort tab. | Today → latest workout in first-screen priority → sport-appropriate essential metrics → one clearly named next analysis action. | Keep original FIT/source for owner and short access to advanced metrics. |
| Athlete, find history | Activities → reveal custom date → enter start/end → display results → detail → explicit return. | Expose a direct known-date starting action and restore list position, filter and page on return. | Exact type and group semantics, pagination, Tehran range boundaries and native browser history. |
| Athlete, monthly body analysis | Progress or Today → Body → New → five-stage form with navigable steps → history → edit or compare. | Offer a visible path from required fields to review and save while keeping five structured groups available. | Preserve unrelated optional values, confirmation, device/model restrictions and schema. |
| Coach, latest training and progress | Today → latest card → specialist tab. Progress → selected fitness history. | Make the useful specialist action obvious in the workout opening screen. | Authorized technical metrics remain visible; owner raw, GPS and FIT stay gated. |
| Viewer, understand shared status | Today read-only banner → shared cards and progress; section availability depends on grants. | Use plain-language status and keep grant-restricted destinations and denied-access feedback aligned. | No athlete writes. Own password and sign-out continue to work. |

Click paths are scripted observations or source walkthroughs as indicated by the [test matrix](04-TEST-MATRIX.md). Whether people read the cues correctly and whether they can find a date in 15 seconds require a trial without instructions.
