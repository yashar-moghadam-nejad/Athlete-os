# Development and validation

The [README](../../README.md) is the local setup sequence. Unit and integration test entry points are in [package.json](../../package.json) and the [CI workflow](../../.github/workflows/setup-validation.yml). DB/HTTP tests require a disposable database called `athlete_os_test`. Keep the test secrets in an ignored file or in the process environment. Never point suite tooling at a hosted database.

```sh
node --env-file=.env --test tests/{calendar,redesign,sharing-migration,viewer-migration,security-migration,auth-db,garmin,garmin-db,garmin-container}.test.mjs
node --env-file=.env tests/auth-http.test.mjs
node --env-file=.env tests/mvp-http.test.mjs
node --env-file=.env tests/viewer-http.test.mjs
```

For HTTP checks, serve the built app on localhost:3000. Use a disposable standalone copy with the public assets and static build outputs copied as in the Dockerfile. Run authenticated suites against disposable fixtures. To exercise the trusted-source branch, serve the isolated app with `AUTH_TRUST_CLIENT_IP=true` and set `TEST_TRUSTED_LOGIN_SOURCE=true` for the HTTP test. Set `TEST_WORKER_DATABASE_URL` to a restricted role on the disposable database to exercise worker grants. The database error test alters its isolated DB temporarily and restores it in cleanup.

Install Playwright/Chromium and axe-core outside the app. Set `GARMIN_PLAYWRIGHT_MODULE`, `GARMIN_CHROMIUM_PATH` and `REDESIGN_AXE` to their paths. `V3_BROWSER_CHECKS=true` enables the responsive/PWA suite. `V3_TEST_DEPLOYED_SW` can point at the isolated standalone service worker to test update. Optional `V3_SCREENSHOTS` points captures at a scratch directory with synthetic fixtures only.

```sh
node --env-file=.env tests/garmin-http.test.mjs
node --env-file=.env tests/redesign-error-http.test.mjs
node --env-file=.env tests/redesign-performance.test.mjs
```

For comparable measurements use [the V4 benchmark protocol](../archive/architecture-v4/PERFORMANCE_BASELINE.md). Use the existing [role policy](../security/SECURITY_MODEL.md) and [data contracts](../architecture/DATA_MODEL.md) when adding tests. Open a PR for review before any release action.

## Integration API coverage

After `npm ci` and `npm run db:generate`, run `node scripts/validate-api-coverage.mjs` and `node --test tests/api-coverage.test.mjs`. Review the [V6 audit](../integrations/v6/AUDIT.md). The `--release` gate intentionally fails in the incomplete checkpoint. Once actual V6 coverage checks are implemented and green, the owner can make the named API coverage governance job a required check in GitHub Settings → Rules → Rulesets (or Branches → Branch protection rules) for staging. Do not change repository protection without separate approval.
