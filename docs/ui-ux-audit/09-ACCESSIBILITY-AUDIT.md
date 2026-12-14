# Accessibility audit

Reference: [WCAG 2.2](https://www.w3.org/TR/wcag/) AA. Playwright used Chromium 158.0.8127.0 and headless WebKit 26.0. Axe-core 4.10.3 ran on ten screens at 390×844 in each engine and ten more at 1366×768 in Chromium. It reported **zero automatic violations in 30 scans**. Review `axe[].incomplete` in the evidence files before interpreting rules with undecidable cases. The legacy regression added 12 Chromium scans on a separate fixture. Neither run supports a conformance claim.

| Check | Evidence | Result / limit |
|---|---|---|
| Landmarks, headings, names, controls | AppShell main/navigation, >200 layout observations and 30 axe scans | Main nav has an accessible name and active state. Form field names, labeled tables and chart SVG/range labels exist in exercised states. No finding for scanned general labels. |
| Keyboard and reflow | Tab reaches named skip link after refresh. Chart points receive focus and ArrowRight in B08. Escape cancels synthetic deletion. Reflow observed at 320 CSS px and 390 CSS px with 200% root text size stress on Sleep. | Keyboard actions verified on the scripted path; full focus order, focus obscuration with sticky bars on every route, browser zoom and actual OS text scaling require wider testing. |
| Targets and fixed nav | Measured visible primary-nav height across checked viewports; target at least 44 CSS px on standard mobile. | Near bottom, results depend on display cutout, browser chrome and text scaling. Hardware and native gestures were not tested. |
| Contrast | Opaque text/panel color ratios in [visual audit](07-VISUAL-DESIGN-AUDIT.md); automated scans | Text token pairs tested are above 4.5:1. Low-contrast borders require context-specific inspection under SC 1.4.11 when their visual boundary is necessary. |
| Charts | Keyboard point control, SVG accessible name, status updates, disclosure/table and missing data checkout. | Dense timeline labels and wraps can still interfere with visual comprehension. Chart equivalence in VoiceOver/TalkBack/NVDA was not executed. |
| Scrollable data tables | Table wrappers expose named focusable regions; segment table has a row scope; generic swim table wraps at 390px. | UX-006: readability flaw with no measured page-level horizontal overflow. Accessible heading association and focus behavior need a participant check with a screen reader. |
| Errors, loading, offline | Chromium browser delayed route, cancel and retry, isolated database-read failure and retry. | WebKit delayed feedback worked; offline emulation returned an internal browser error so recovery there is partial. |
| RTL and mixed text | `dir=rtl` across all layout surfaces, existing `<bdi>` on values, source timestamp exception B03/D02. | Readable formatting in common paths; optional previous date, content wrapping and assisted pronunciation still merit follow-up. |
| Reduced motion | `src/app/globals.css:176` declares `prefers-reduced-motion` rules. | Static only; no motion-sensitive participant or reduced-motion walkthrough. |

Unexecuted full accessibility scope includes native assistive technology, speech/voice interaction, high-contrast mode, systematic text scaling and browser zoom on all screens, physical-device safe areas and long-text stress on every view. Scoring uses available task checks only and leaves other criterion entries blank.
