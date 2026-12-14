# Evidence index

- Baseline [staging commit](https://github.com/yashar-moghadam-nejad/Athlete-os/commit/730289bef27f616d6944d7804eca7a2a9e266f4c) and [main reference](https://github.com/yashar-moghadam-nejad/Athlete-os/commit/bccf3e0942ce41fc13942ea1829ef06801af38ba).
- Historical screenshots and decisions are indexed in [V3 validation](../archive/redesign-v3/VALIDATION.md#screen-captures-and-design-comparison) and [V2 validation](../archive/redesign/VALIDATION.md#visual-evidence). These depict earlier commits.
- Product requirements derive from the owner's interview extract reproduced as findings in `01-USER-RESEARCH.md`.

## Current executable evidence

| Evidence | Scope |
|---|---|
| [Chromium browser report](evidence/browser-results.json) | Chromium 158.0.8127.0, 27 surfaces × five viewport sizes, 35 primary scenarios, 36 exact type fixtures, 20 axe runs and supplementary geometry. |
| [WebKit browser report](evidence/webkit-results.json) | Headless WebKit 26.0, 27 surfaces × three mobile sizes, 34 applicable primary journeys at 390px, the desktop scenario marked N/A, 36 type fixtures and ten axe runs. |
| [Machine-readable outcomes](test-results.json) | Mapped acceptance targets, role and mobile/desktop outcomes, supplemental coverage and test commands in ledger. |
| [Image metadata](evidence/screenshots.json) | Baseline SHA, original viewport, role, scenario IDs, fixture and capture date for each image. Fixed nav appears at its first-screen position in full-page captures. |
| [Short command results](evidence/execution-summary.md) | Sanitized running evidence for actual command invocations. |

## Screenshot gallery

| Capture | Route | Viewport | Role | Scenario |
|---|---|---|---|---|
| [chromium-activities-1366.png](evidence/screenshots/chromium-activities-1366.png) | `/activities` | 1366×768 | athlete | B09, B11, D02 |
| [chromium-activities-390.png](evidence/screenshots/chromium-activities-390.png) | `/activities` | 390×844 | athlete | B09, B11, D02 |
| [chromium-body-1366.png](evidence/screenshots/chromium-body-1366.png) | `/body` | 1366×768 | athlete | C02, C04 |
| [chromium-body-390.png](evidence/screenshots/chromium-body-390.png) | `/body` | 390×844 | athlete | C02, C04 |
| [chromium-body-compare-1366.png](evidence/screenshots/chromium-body-compare-1366.png) | `/body?tab=compare` | 1366×768 | athlete | C02, C06 |
| [chromium-body-compare-390.png](evidence/screenshots/chromium-body-compare-390.png) | `/body?tab=compare` | 390×844 | athlete | C02, C06 |
| [chromium-body-cross-device-390.png](evidence/screenshots/chromium-body-cross-device-390.png) | `/body?tab=compare` | 390×844 | athlete | C06 |
| [chromium-body-new-1366.png](evidence/screenshots/chromium-body-new-1366.png) | `/body?tab=new` | 1366×768 | athlete | C01, C05 |
| [chromium-body-new-390.png](evidence/screenshots/chromium-body-new-390.png) | `/body?tab=new` | 390×844 | athlete | C01, C05 |
| [chromium-body-trends-390.png](evidence/screenshots/chromium-body-trends-390.png) | `/body?tab=trends` | 390×844 | athlete | C03, D05 |
| [chromium-coach-1366.png](evidence/screenshots/chromium-coach-1366.png) | `/activities/700` | 1366×768 | coach | E01 |
| [chromium-coach-390.png](evidence/screenshots/chromium-coach-390.png) | `/activities/700` | 390×844 | coach | E01 |
| [chromium-cycling-390.png](evidence/screenshots/chromium-cycling-390.png) | `/activities/703` | 390×844 | athlete | B05 |
| [chromium-empty-390.png](evidence/screenshots/chromium-empty-390.png) | `/dashboard` | 390×844 | athlete | A06, D07 |
| [chromium-energy-390.png](evidence/screenshots/chromium-energy-390.png) | `/health/energy` | 390×844 | athlete | A04, D07 |
| [chromium-error-retry-390.png](evidence/screenshots/chromium-error-retry-390.png) | `/health` | 390×844 | athlete | D06 |
| [chromium-health-1366.png](evidence/screenshots/chromium-health-1366.png) | `/health` | 1366×768 | athlete | A04, A05 |
| [chromium-health-390.png](evidence/screenshots/chromium-health-390.png) | `/health` | 390×844 | athlete | A04, A05 |
| [chromium-heart-390.png](evidence/screenshots/chromium-heart-390.png) | `/health/heart` | 390×844 | athlete | A04 |
| [chromium-heart-chart-1366.png](evidence/screenshots/chromium-heart-chart-1366.png) | `/activities/700?tab=charts` | 1366×768 | athlete | B08, D05 |
| [chromium-heart-chart-390.png](evidence/screenshots/chromium-heart-chart-390.png) | `/activities/700?tab=charts` | 390×844 | athlete | B08, D05 |
| [chromium-hrv-390.png](evidence/screenshots/chromium-hrv-390.png) | `/health/hrv` | 390×844 | athlete | A03, A05 |
| [chromium-install-390.png](evidence/screenshots/chromium-install-390.png) | `/install` | 390×844 | athlete | D06 |
| [chromium-loading-390.png](evidence/screenshots/chromium-loading-390.png) | `/dashboard` | 390×844 | athlete | D06 |
| [chromium-login-390.png](evidence/screenshots/chromium-login-390.png) | `/login` | 390×844 | anonymous | D01 |
| [chromium-missing-route-390.png](evidence/screenshots/chromium-missing-route-390.png) | `/no-audit-page` | 390×844 | anonymous | D06 |
| [chromium-more-390.png](evidence/screenshots/chromium-more-390.png) | `/more` | 390×844 | athlete | D01, D03 |
| [chromium-movement-390.png](evidence/screenshots/chromium-movement-390.png) | `/health/movement` | 390×844 | athlete | A05 |
| [chromium-multisport-390.png](evidence/screenshots/chromium-multisport-390.png) | `/activities/705` | 390×844 | athlete | B07 |
| [chromium-offline-390.png](evidence/screenshots/chromium-offline-390.png) | `/dashboard` | 390×844 | athlete | D06 |
| [chromium-performance-trend-390.png](evidence/screenshots/chromium-performance-trend-390.png) | `/performance/generic` | 390×844 | athlete | D05, D08 |
| [chromium-progress-1366.png](evidence/screenshots/chromium-progress-1366.png) | `/performance` | 1366×768 | athlete | D01, D08 |
| [chromium-progress-390.png](evidence/screenshots/chromium-progress-390.png) | `/performance` | 390×844 | athlete | D01, D08 |
| [chromium-races-390.png](evidence/screenshots/chromium-races-390.png) | `/races` | 390×844 | athlete | D02 |
| [chromium-respiration-390.png](evidence/screenshots/chromium-respiration-390.png) | `/health/respiration` | 390×844 | athlete | A05 |
| [chromium-running-1366.png](evidence/screenshots/chromium-running-1366.png) | `/activities/700` | 1366×768 | athlete | B02 |
| [chromium-running-390.png](evidence/screenshots/chromium-running-390.png) | `/activities/700` | 390×844 | athlete | B02 |
| [chromium-settings-1366.png](evidence/screenshots/chromium-settings-1366.png) | `/settings` | 1366×768 | athlete | A06, D02, E04 |
| [chromium-settings-390.png](evidence/screenshots/chromium-settings-390.png) | `/settings` | 390×844 | athlete | A06, D02, E04 |
| [chromium-sleep-390.png](evidence/screenshots/chromium-sleep-390.png) | `/health/sleep` | 390×844 | athlete | A02, A05 |
| [chromium-strength-390.png](evidence/screenshots/chromium-strength-390.png) | `/activities/704` | 390×844 | athlete | B06 |
| [chromium-stress-390.png](evidence/screenshots/chromium-stress-390.png) | `/health/stress` | 390×844 | athlete | A04 |
| [chromium-swim-rest-390.png](evidence/screenshots/chromium-swim-rest-390.png) | `/activities/702?tab=laps` | 390×844 | athlete | B04 |
| [chromium-swimming-390.png](evidence/screenshots/chromium-swimming-390.png) | `/activities/702` | 390×844 | athlete | B04 |
| [chromium-today-1366.png](evidence/screenshots/chromium-today-1366.png) | `/dashboard` | 1366×768 | athlete | A01, A06, B01, D03, D04 |
| [chromium-today-390.png](evidence/screenshots/chromium-today-390.png) | `/dashboard` | 390×844 | athlete | A01, A06, B01, D03, D04 |
| [chromium-treadmill-390.png](evidence/screenshots/chromium-treadmill-390.png) | `/activities/701` | 390×844 | athlete | B03, D02 |
| [chromium-viewer-1366.png](evidence/screenshots/chromium-viewer-1366.png) | `/dashboard` | 1366×768 | viewer | E03 |
| [chromium-viewer-390.png](evidence/screenshots/chromium-viewer-390.png) | `/dashboard` | 390×844 | viewer | E03 |
| [webkit-body-cross-device-390.png](evidence/screenshots/webkit-body-cross-device-390.png) | `/body?tab=compare` | 390×844 | athlete | C06 |
| [webkit-coach-390.png](evidence/screenshots/webkit-coach-390.png) | `/activities/700` | 390×844 | coach | E01 |
| [webkit-empty-390.png](evidence/screenshots/webkit-empty-390.png) | `/dashboard` | 390×844 | athlete | A06, D07 |
| [webkit-loading-390.png](evidence/screenshots/webkit-loading-390.png) | `/dashboard` | 390×844 | athlete | D06 |
| [webkit-login-390.png](evidence/screenshots/webkit-login-390.png) | `/login` | 390×844 | anonymous | D01 |
| [webkit-missing-route-390.png](evidence/screenshots/webkit-missing-route-390.png) | `/no-audit-page` | 390×844 | anonymous | D06 |
| [webkit-swim-rest-390.png](evidence/screenshots/webkit-swim-rest-390.png) | `/activities/702?tab=laps` | 390×844 | athlete | B04 |
| [webkit-viewer-390.png](evidence/screenshots/webkit-viewer-390.png) | `/dashboard` | 390×844 | viewer | E03 |
