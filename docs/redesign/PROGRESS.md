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
Foundation and date range changes are in the working tree, not yet validated or committed. Chart replacement is in progress: display.tsx imports components/series.tsx, which is the next file to create. npm ci was started (collect result); no database configured yet. Source request is in the uploaded attachment; audit and this checklist record scope. Do not restart completed inspection. No worker/client/adapter changes have been made.

### Checkpoint 1 — foundation, ranges, charts and activity presentation
Implemented shell/navigation, font/tokens, metric disclosure, original-sample chart tables, interactive charts, canonical route aliases, Persian range component and sport summary/detail grouping. `npm ci` succeeded (existing ESLint peer warnings). `npm run db:generate`, `npm run typecheck`, `npm run lint` passed (lint: two pre-existing warnings). `node --test tests/calendar.test.mjs tests/redesign.test.mjs`: 6/6 passed. Browser verification still pending; these checklist items remain unchecked until full validation. Next: integrated dashboard/performance, synchronization presentation, scoped coach sharing, then DB/browser regression.
