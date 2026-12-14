# Information architecture and product inventory

| Surface | Routes | Core components and behavior |
|---|---|---|
| Entry and anonymous | `/`, `/login`, `/change-password`, missing route, `/manifest.webmanifest`, `/pwa/offline-v1.html` | Root redirect, login and password forms, public offline shell, not-found, manifest |
| Today | `/dashboard` | `GarminDashboard`, `ConditionCards`, weekly rollup, `ActivityLink`, `SportCards`, `BodySummary`, featured race and owner `SyncStatus` |
| Activities | `/activities`, `/activities/[id]`; legacy `/garmin/activities` and `/garmin/activities/[id]` | `ActivitiesPage`, `ActivityDetail`, `DateRangeSelector`, `ActivityShare`, `Series`, `SetTable`, `LapTable`, `RawFields`; query-backed tabs and return context |
| Health and Recovery | `/health`, `/health/[metric]`, `/recovery`, legacy `/garmin/health` and `/garmin/recovery` | Overview, `HealthTabs`, `ConditionCards` and `WellnessPage`; sleep, HRV, heart, energy, stress, respiration and movement |
| Progress and body | `/performance`, `/performance/[metric]`, `/body`, legacy `/garmin/fitness` | Sport cards and specialized charts, `BodySummary`, `PaperForm`, latest, history, trends, compare, segment report |
| More | `/more`, `/races`, `/settings`, `/install` | Owner Garmin and sharing settings, roles and flags, account, race forms/countdown, PWA setup |
| Shared activity | `/share/activity/[athleteId]/[id]` | Relative destination through authentication and current authorization, then canonical detail |
| File transport and service routes | `/garmin/activities/[id]/fit/[hash]`, `/api/auth/[...nextauth]`, `/api/health`, `/api/readiness`, `/api/integration/v1/{status,datasets,datasets/[dataset],query}`, `/api/integration/v2/{catalog,coverage,datasets,datasets/[dataset],query,series,status}` | Separate route boundary, no UX score for service endpoints |

`AppShell` supplies skip link, sidebar, mobile bar and current-section mapping. The five destinations are Today, Activities, Health, Progress and More. Body is reached through Today and Progress. Garmin administration is reached through Settings or the owner sync shortcut. Buttons, panels, headings, dialogs, confirmation and feedback use shared components. `DateRangeSelector`, `RangeInputs`, `DateField`, `Series`, `StackedSeries` and table wrappers recur across features.

| Prior decision | Current audit treatment |
|---|---|
| V3 approved five destinations, chart-free Today, health/recovery hub, specialist details, PWA | Use as design history. Baseline measurements come from staging. |
| V2/V3 synthetic screenshots | Historical comparisons only, including archived dashboard, recovery and run surfaces and V3 12-view mobile/desktop gallery. |
| December 2 scope retired planner and Workout Builder | No invented target or planned session. |
| Exact Garmin activity type alongside group | Benchmark exact identity, sport-specific defaults and shared renderer separately. |
| Coach/Viewer area grants | Compare permitted entry points with outcomes by role. See the [security model](../security/SECURITY_MODEL.md). |

Source anchors: [`AppShell` lines 7–62](../../src/components/app-shell.tsx#L7-L62), [`GarminDashboard` lines 12–37](../../src/features/garmin/dashboard.tsx#L12-L37), [`ActivityDetail` lines 194–300](../../src/features/garmin/activities.tsx#L194-L300), and [V3 design decisions](../archive/redesign-v3/DELIVERY.md). The raw and transport branches retain their existing owner gate.
