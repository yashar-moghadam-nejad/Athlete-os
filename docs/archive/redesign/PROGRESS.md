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
- [x] Foundation: tokens, bundled font, consistent icons, desktop/mobile navigation, progressive metric disclosure.
- [x] Shared Persian date ranges, validation, period navigation and preserved tab state.
- [x] Charts: axes, touch/keyboard inspection, baseline bands, accessible original data.
- [x] Sport-aware history, filters, details, correct units and multisport totals.
- [x] Integrated dashboard and performance summaries/comparisons.
- [x] Recovery and health organization, missing/partial data states.
- [x] Synchronization settings and compact status without ingestion changes.
- [x] Body/competition integration and visual consistency.
- [x] Explicit athlete-controlled coach sharing, default denied, protected raw/FIT/settings.
- [x] Loading, error and empty states.

## Validation and delivery
- [x] Existing and new unit tests.
- [x] Isolated PostgreSQL migration and integration tests.
- [x] Authentication, sharing, isolation, FIT and revocation tests.
- [x] Lint and typecheck.
- [x] Production build.
- [x] Browser validation at 320, 360, 390, 430, 768, 1024, 1440, 1920 pixels.
- [x] Visual inspection, keyboard/accessibility, partial data and error flows.
- [x] Final self-audit; fix and retest discovered issues.
- [x] Delivery report with acceptance statuses and limitations.
- [x] Final PR against staging after implementation and local tests: [#39](https://github.com/yashar-moghadam-nejad/Athlete-os/pull/39).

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

### Checkpoint 5 — responsive/a11y sweep and recovery behavior
Full Chromium sweep passed on 20 routes at all eight required widths (160 route/viewport checks), including axe WCAG A/AA tags at 390px, bundled font, RTL, no page overflow, modal Escape and HRV chart controls. Desktop/mobile screenshots inspected. Failure-injection browser test verified redacted errors but revealed Retry did not refetch server components; fixed with router.refresh plus boundary reset, new reproducible error HTTP regression added. Desktop dashboard now places training/recent activities alongside each other and uses compact body/competition summaries. Rebuild and targeted/full browser rerun pending for these final corrections.

### Checkpoint 6 — large FIT regression fixed, final retest pending
20,000-sample FIT benchmark exceeded the 30s browser timeout and slowed the simultaneous sweep. Root cause: passing every sample (including empty series) to client chart components. Added server-side bounded visual sampling, omitted empty FIT series, and a whitelist-scoped paginated original-samples view accessible to authorized readers. Original data/FIT untouched. New sampling regression passes (extrema/gaps retained). Rerun performance alone first, then the responsive suite; do not run the stress fixture concurrently with the sweep. Dependency audit: production zero findings; full tree has one pre-existing low-severity minimatch advisory, no moderate/high/critical findings.

### Checkpoint 7 — final evidence and review preparation
Large-data test passed after the fix: annual HRV 686ms, 20,000 FIT samples 4675ms, 1,036 plotted markers across charts, original sample pagination verified. Final unit/database/supervisor suite: 25/25 passed, zero skips. Final lint/typecheck/build pass. Full browser/a11y sweep passed after chart changes; the last sweep also passed on the final dashboard query ordering (nulls-last and per-metric limits). Delivery and validation reports are written. Next: collect the sweep, preserve final screenshots, commit correction/evidence, push feature branch and create the final review PR against staging. Do not merge or deploy.

### Checkpoint 8 — implementation and local validation complete
Final Garmin HTTP/Chromium run passed: all 160 route/viewport checks, tested mobile axe checks, navigation/chart interactions, authorization and revocation. Final synthetic screenshots preserved in `screenshots/`. All implementation, local tests and self-audit are complete; see VALIDATION.md for commands and DELIVERY.md for acceptance details and limits. Next: commit this evidence, push feature branch, open final PR to staging, and record its URL. No merge or deployment.

### Checkpoint 9 — review ready
Implementation and evidence committed in `f59bda4`, `1a04fc0`, and `204f1f8`; branch pushed. Final PR: https://github.com/yashar-moghadam-nejad/Athlete-os/pull/39 targeting staging. All local validation complete; GitHub CI status is tracked on the PR. No merge or deployment. Resume only for review feedback or CI findings; do not repeat completed implementation or validation without a new change or failure.
