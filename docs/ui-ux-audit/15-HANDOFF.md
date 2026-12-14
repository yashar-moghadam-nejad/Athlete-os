# Audit handoff

Start with the [Persian management report](00-EXECUTIVE-SUMMARY.md) and [priority issues](11-ISSUE-REGISTER.md). The reference baseline is staging `730289bef27f616d6944d7804eca7a2a9e266f4c` and comparison ref is main `bccf3e0942ce41fc13942ea1829ef06801af38ba`. The branch and draft target are `audit/ui-ux-benchmark` and `staging`. Audit-only work is ready to review. Implementation is outside this PR and awaits explicit approval.

| Review need | Material |
|---|---|
| Reproduce Playwright scope | [Isolated runner instructions](../../tests/ui-ux-audit/README.md), [fixtures](../../tests/ui-ux-audit/fixtures.mjs), [audit runner](../../tests/ui-ux-audit/browser.mjs) |
| Inspect exact results | [35-scenario matrix](04-TEST-MATRIX.md), [result JSON](test-results.json), [provisional scorecard](12-SCORECARD.md) |
| Verify screenshots and baseline | [Evidence index](EVIDENCE-INDEX.md), [capture manifest](evidence/screenshots.json), [checkpoint ledger](CHECKPOINT-LEDGER.md) |
| Pick a future scope | [Recommendations](13-RECOMMENDATIONS.md), [redesign requirements](14-REDESIGN-REQUIREMENTS.md) |

The local run used PostgreSQL 16.16 bound to loopback with Unix sockets disabled in this executor, Chromium 158.0.8127.0 from the npm fallback and a Playwright bundle for headless WebKit 26.0. WebKit bootstrapped with the Debian WOFF2 shared libraries in the scratch browser bundle. Screens were captured using synthetic accounts. For the database-read failure capture, the repository error test was run with one `page.screenshot` call immediately after the error heading appeared and with a 390×844 mobile viewport. It subsequently verified the standard retry. See the [execution summary](evidence/execution-summary.md).

Rerun the same commands and fixtures on the redesign branch. Reconcile screen, fixture, role, access and baseline metadata before comparing scores. Validate unaided target time and understanding with the athlete, coach and Viewer on an iPhone and Android phone. Use physical safe-area and input checks, OS text scaling and screen readers. Confirm offline Safari explicitly. Obtain any real catalog breadth separately through an authorized data route if needed. No production fit archive, data, code, infrastructure, role or permissions were modified.
