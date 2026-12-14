# Checkpoint ledger

Baseline 2026-12-14 (Tehran) is staging `730289bef27f616d6944d7804eca7a2a9e266f4c`. Reference `main` is `bccf3e0942ce41fc13942ea1829ef06801af38ba`. Verified via GitHub Git refs and `git ls-remote`. Hosted deployment lineage was outside this audit and was not inferred. No prior dedicated branch or open PR was found. The requested branch naming takes precedence over the repository default.

| Checkpoint | Status | Commands and evidence | Remaining work / next action |
|---|---|---|---|
| CP-00 Baseline and environment | PARTIAL | `git ls-remote`, `git clone --branch staging`, `git status --short`, `rg --files -g '*AGENTS.md'`, `npm ci`; reviewed root instructions, README and current scope, architecture, development and security docs. Node 24.24.0, packaged Chromium executable unavailable. | Start a disposable database and verify the alternative browser distribution before authenticated scenarios. |
| CP-01 Product and UX inventory | PASS | `rg --files src`, reviewed historical V2 and V3 reports and gallery inventories, built-route listing, `activities.tsx`, `adapters.mjs`, `dates.ts`, source roles and browser infrastructure. See 01, 05, 06 and 08. | Enumerate provider-defined types with synthetic representative records in CP-04. |
| CP-02–CP-11 | PENDING | See audit plan. | Wire isolated browser runner. |
