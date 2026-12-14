# Checkpoint ledger

Baseline 2026-12-14 (Tehran) is staging `730289bef27f616d6944d7804eca7a2a9e266f4c`. Reference `main` is `bccf3e0942ce41fc13942ea1829ef06801af38ba`. Verified via GitHub Git refs and `git ls-remote`. Hosted deployment lineage was outside this audit and was not inferred. No prior dedicated branch or open PR was found. The requested branch naming takes precedence over the repository default.

| Checkpoint | Status | Commands and evidence | Remaining work / next action |
|---|---|---|---|
| CP-00 Baseline and environment | PASS | `git ls-remote`, `git clone --branch staging`, `git status --short`, `rg --files -g '*AGENTS.md'`, `npm ci`, `npm run db:generate`, `npm run build`, `npm run db:migrate`; reviewed repository scope/architecture/security. Node 24.24.0, isolated PostgreSQL 16.16, local standalone build, worker disabled, Chromium fallback launched and reached the health probe. | Production version and production athlete data remain outside scope. |
| CP-01 Product and UX inventory | PASS | `rg --files src`, reviewed historical V2 and V3 reports and gallery inventories, built-route listing, `activities.tsx`, `adapters.mjs`, `dates.ts`, source roles and browser infrastructure. See 01, 05, 06 and 08. | Enumerate provider-defined types with synthetic representative records in CP-04. |
| CP-02 Test infrastructure | PASS | Playwright 1.58.2 and axe-core 4.10.3 installed outside app; alternative Chromium 158.0.8127.0 launched; localhost profile fixtures and capture verified. `tests/garmin-http.test.mjs` with `V3_BROWSER_CHECKS=true` passed 96 responsive screen checks and 12 axe scans. `tests/viewer-http.test.mjs` passed. Test database and app were launched in the same execution namespace. | Run final benchmark fixtures and collect screenshot metadata. |
| CP-03 Dashboard and recovery | PARTIAL | Executed A01–A06, dashboard geometry at five Chromium and three WebKit viewports. Four recovery tiles are visible; latest card starts below fold on mobile. | Human 10-second understanding remains untested. |
| CP-04–CP-11 | PENDING | See audit plan. | Review sport payload variation and B scenarios. |
