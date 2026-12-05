# Persistent redesign checklist

Branch: `feature/ui-ux-redesign-v2`
Baseline: `7545f88463baf63b3ebf8fe7d2a91224aa77e13d`
No merges, deployments or live data access. Open final PR only after implementation and testing.

## Completed inspection
- [x] Verify latest remote staging, clone and create isolated feature branch.
- [x] Read AGENTS, scope override, BRD, technical design and prototype.
- [x] Audit shell, routes, data readers, charts, auth, schema, body/races, synchronization presentation and test structure.
- [x] Record findings in AUDIT.md.

## Implementation (check only after relevant checks)
- [ ] Foundation: tokens, bundled font, consistent icons, desktop/mobile navigation, progressive metric disclosure.
- [ ] Shared Persian date ranges, validation, period navigation and preserved tab state.
- [ ] Charts: axes, touch/keyboard inspection, baseline bands, accessible original data.
- [ ] Sport-aware history, filters, details, correct units and multisport totals.
- [ ] Integrated dashboard and performance summaries/comparisons.
- [ ] Recovery and health organization, missing/partial data states.
- [ ] Synchronization settings and compact status without ingestion changes.
- [ ] Body/competition integration and visual consistency.
- [ ] Explicit athlete-controlled coach sharing, default denied, protected raw/FIT/settings.
- [ ] Loading, error and empty states.

## Validation and delivery
- [ ] Existing and new unit tests.
- [ ] Isolated PostgreSQL migration and integration tests.
- [ ] Authentication, sharing, isolation, FIT and revocation tests.
- [ ] Lint and typecheck.
- [ ] Production build.
- [ ] Browser validation at 320, 360, 390, 430, 768, 1024, 1440, 1920 pixels.
- [ ] Visual inspection, keyboard/accessibility, partial data and error flows.
- [ ] Final self-audit; fix and retest discovered issues.
- [ ] Delivery report with acceptance statuses and limitations.
- [ ] Final PR against staging (only after all remaining work/tests).

## Current checkpoint
Resume from the newest checkpoint below. The workspace holds the complete implementation under review; don't repeat the initial audit. Test-only PostgreSQL uses port 5433; production build is served locally on port 3000. No production service or Garmin API is configured. Browser fixtures clean up after themselves. Scratch tools and screenshots live under `/workspace/scratch/athlete-validation`.

### Checkpoint 1 — foundation, ranges, charts and activity presentation
Implemented shell/navigation, font/tokens, metric disclosure, original-sample chart tables, interactive charts, canonical route aliases, Persian range component and sport summary/detail grouping. `npm ci` succeeded (existing ESLint peer warnings). `npm run db:generate`, `npm run typecheck`, `npm run lint` passed (lint: two pre-existing warnings). `node --test tests/calendar.test.mjs tests/redesign.test.mjs`: 6/6 passed. Browser verification still pending; these checklist items remain unchecked until full validation. Next: integrated dashboard/performance, synchronization presentation, scoped coach sharing, then DB/browser regression.

### Checkpoint 2 — integration and privacy
Dashboard/performance, health grouping, sport detail tables, compact sync status and additive coach-sharing schema implemented. Isolated PostgreSQL on port 5433; local .env contains generated test-only secrets (ignored by Git). No live integration configured. Existing unit/database/container tests: 21/21 passed. Production build passed. HTTP auth, MVP/body, Garmin and new sharing/isolation tests passed after removing a global loading boundary that incorrectly streamed denied requests with HTTP 200. Local skeletons remain after authorization. Body chart reuse, date-input switching and stacked chart interaction are the current final polish; rerun lint/typecheck/build before next commit. Browser/a11y verification remains pending.

### Checkpoint 3 — self-audit and browser corrections
Expanded browser fixtures cover all four sports, FIT charts/laps, body history/trends/compare/forms, competitions and sharing. At 390px axe found non-focusable scroll regions in the training chart and body comparison; both patterns are corrected across data tables. Mobile screenshot reviewed: compacted weekly detail, fixed Persian observation labels, removed repeated featured competition. Body trends now use the shared interactive chart. Dependency audit (`npm audit --omit=dev`): zero known vulnerabilities. Lint/typecheck passed; source diff confirms no changes to worker/client/adapters/auth/scheduler. Full 8-width browser/a11y sweep must be rerun after final build.

### Checkpoint 4 — integration ready for visual sign-off
Latest production build, lint and typecheck pass. 22 unit/database/container tests pass; additional migration-upgrade test passes (existing assignment retains data, all new flags default false). Auth/MVP/body/Garmin/sharing HTTP suites passed on preceding build; final browser sweep is running on the current build. No dependency changes. Remaining: finish browser/a11y sweep and visual review; resolve any findings; final acceptance report and only then PR.
