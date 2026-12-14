# Visual design and hierarchy

The active theme is dark and uses Vazirmatn with fallback Tahoma/Arial. CSS uses global body text around 14 CSS px and 1.85 line height, with a clamp for headings, 10–12 px on small navigation and metadata, roughly 12–16 px internal padding at mobile sizes, and often 44 px interaction height. Active controls use lime, panels have dark neutral surfaces, and category and status tints already exist. See `src/app/globals.css:171–176,185–257,288–314`. Geometric viewport checks and observed screenshots are indexed in Evidence.

| Element | Baseline evidence | Assessment |
|---|---|---|
| Dashboard | The weekly rollup is first in source order inside `.v3-today-columns` and stacks before latest workout at ≤760px. Desktop places both on one row. | Important mobile post-workout entry can begin below the first viewport even with one-click routing. Group/role and weekly workout volume change its vertical position. |
| Health cards | Shared background, label styling and icons with the same computed muted tint. Icons/labels still distinguish conditions. | Owner’s monochrome report matches visual uniformity. Faster recognition with category color remains a testable design hypothesis. |
| Activities | Sport icon tints already include run blue, cycling ochre, swim cyan and strength purple. Other categories currently use the brand accent or shared class treatment. | Preserve written sport names and icons. Strength and multiple unrelated fallback groups should still be distinguishable by words. |
| Status | Text accompanies stale, warning, success and error cues. | Keep semantic state colors independent from category cues. Avoid status interpretation of category colors. |
| Chart | Shared lime series, small ticks, a separate point-control slider, status line and table disclosure. Raw x labels are long persisting timestamp strings; table can be separately scrolled. | Test chart tick and table cell readability at 360/390px and text enlargement; raw values remain accessible through disclosure. |
| Focus and selection | CSS changes border/color and gives `aria-current` cues. `:focus-visible` styles common controls and scrolling regions. Bottom bar is fixed. | Check focused items and sticky controls at text zoom and on hardware; computed outline alone does not prove WCAG conformance. |
| Breakpoints | 360 compact, 760 mobile shell, 1000 two-column/compact rules, 1100 width/chart changes. Padding accounts for `safe-area-inset-bottom`. | Desktop remains constrained to a readable canvas. Emulation checks CSS and first-screen positions; physical safe areas remain unverified. |

| Concept | Evaluation |
|---|---|
| Running green, cycling orange, swimming blue, strength purple | Cycling/swim/strength broadly match current category cues. Existing running blue should be tested against a proposed green that could be misread as good status or active navigation. |
| Heart red, sleep indigo, recovery teal | Candidate accents for icons or chart traces. Pair with stable names and units. Red heart color risks appearing as an abnormal state; reserve filled warnings and short labels for status. |

WCAG contrast spot calculations use the effective V3 tokens and opaque colors. Panel `#1a2029` gives approximately 14.45:1 for primary text, 7.37:1 for muted text, and 13.70:1 for accent. Accent focus versus panel has sufficient token contrast. Border `#36404e` is close to 1.56:1 on the panel and should be assessed against 1.4.11 when a boundary carries the control’s identity or state. Contrast and readability at individual overlays, icons, plots, and states depend on compositing and information carried by the component. See the [accessibility audit](09-ACCESSIBILITY-AUDIT.md).
