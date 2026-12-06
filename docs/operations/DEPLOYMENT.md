# Darkube deployment and recovery

This rollout uses the existing Darkube web application and PostgreSQL database, plus a separate private Garmin worker workload. Build all images from the same reviewed commit. Preserve the existing database, Garmin profile binding and key. The web service listens on port 3000 and the worker listens on no port.

## Prepare before deployment

1. Confirm the database, running image digest, scheduler owner and current secret scopes in Darkube. Record job counts, active leases, fences and cursor checkpoints in a restricted operator location. Confirm a tested backup and access to the prior approved images and configuration. If the target predates V3, follow the [V3 rollout](../archive/redesign-v3/DELIVERY.md#migration-instructions).
2. Build the `staging` web target, `worker` worker target and `operator` one-shot target. Use the reviewed image digests for Darkube. Keep the image entrypoints and commands. The web and worker run as the unprivileged image user in separate workloads.
3. Create distinct PostgreSQL login roles with no inherited privileged roles for web and worker. Use an operator/owner connection for migrations and a dedicated backup identity. Ensure TLS and session-mode pooling or a direct connection for the worker advisory lock. Rehearse the role setup on a disposable restore first. See the [owner checklist](../security/INFRASTRUCTURE_VERIFICATION.md).

| Workload | Runtime settings |
|---|---|
| Web `staging` | `DATABASE_URL` using the web role, existing `AUTH_SECRET`, exact HTTPS `AUTH_URL`, `AUTH_TRUST_HOST=true` behind the validated ingress. Set `AUTH_TRUST_CLIENT_IP=true` only after verifying the ingress strips and replaces `X-Real-IP` with a canonical client IP and direct access is blocked. Optional `READINESS_TOKEN` is a dedicated high-entropy secret, required to enable the private DB probe. `GARMIN_SYNC_CONFIGURED=true` and matching `GARMIN_SYNC_INTERVAL_MINUTES` are optional display metadata. |
| Private worker `worker` | `DATABASE_URL` using the worker role, `GARMIN_SCHEDULER_ENABLED=true`, existing `GARMIN_PERSONAL_API_KEY`, `GARMIN_PROFILE_ID`, `GARMIN_TERMS_CONFIRMED` and existing optional history, interval and overlap settings. No web auth, probe, operator or backup secrets. |
| One-shot `operator` | Authorized migration or provisioning `DATABASE_URL` only. Run in a restricted terminal or job. Keep password inputs on protected stdin. Do not mount broad operator credentials in either runtime. |

Remove `GARMIN_PERSONAL_API_KEY`, `GARMIN_PROFILE_ID`, `GARMIN_TERMS_CONFIRMED`, `GARMIN_HISTORY_START`, `GARMIN_OVERLAP_DAYS` and `GARMIN_SCHEDULER_ENABLED` from the web configuration. Review inherited project-level variables and mounts too. Initially keep the new worker scaled to zero. Configure web process liveness on `/api/health`. Configure optional readiness with `Authorization: Bearer <READINESS_TOKEN>` from a private probe only. Use liveness for Darkube health checks if the platform cannot inject private probe headers and keep the DB probe disabled or restricted to a separately authorized internal monitor.

### Migration commands before image rollout

Run the operator image against the already verified target with its migration-role secret injected by Darkube:

```sh
npm --prefix /app/operator run db:migrate
npm --prefix /app/operator run check:db
```

This applies `202612060001_auth_sessions` and `202612060002_security_events`. Both are additive. Existing JWTs lack session records, so users sign in again after the upgraded web image is active. The first migration also increments the account session version on role or active-state changes. It leaves existing version values intact until such a change.

After migration, run the checked-in role grants from a restricted owner terminal with an already configured connection. Replace the sample role names with the roles created for this environment.

```sh
psql -v ON_ERROR_STOP=1 -v web_role=athlete_web -v worker_role=athlete_worker -f scripts/runtime-grants.sql
```

The script grants access to the current public schema. Inspect inherited memberships, PUBLIC privileges, object ownership and database connection privileges separately. Reapply the reviewed grants after any later schema change that requires new privileges.

## Roll out and verify afterward

1. Pause the old scheduler and any recurring or manual worker invocations. Allow its existing 25-second shutdown window. Verify exit and single scheduler ownership before starting a replacement. Leave persisted jobs and leases intact. An interrupted worker's lease can expire naturally.
2. Roll the web deployment to the new digest and web-only variables. Confirm old replicas holding the combined environment have terminated. From a trusted terminal verify `/api/health`; if readiness is enabled, verify authenticated 200 and anonymous 404. Verify HTTPS, Secure/HttpOnly/SameSite cookies, authorized sign-in and the expected first sign-in after upgrade. Check Athlete, Coach and Viewer roles with accounts already approved for verification.
3. Start one private worker replica with the existing Garmin configuration and worker DB role. Check the worker logs for scheduler startup, acquisition of the existing advisory lock and a successful, deferred or legitimately idle result. Verify expected progress at the next five-minute tick. Compare saved cursors and fences using the restricted operator view. Confirm the web has no provider credentials and the worker has no Auth.js secret. No manual sync is needed for routine rollout.
4. Verify security events and alerts, web and worker resource limits, deployment digests and rollback access. Keep the previous images and protected configuration available inside the approved rollback window.

## Rollback and recovery

- If the web fails, roll back to the prior reviewed web image with its previous compatible DB role and **scheduler disabled**. Keep the new worker running independently if it is healthy. Use a fresh Auth.js secret for a rollback to the pre-remediation JWT implementation so previously retired cookies cannot be accepted by that build. Reauthentication is expected. Keep newly added tables and the identity trigger.
- If the worker fails, stop it and wait for shutdown/lease expiry. Restore the prior reviewed worker or scheduler with its approved compatible DB identity and the same Garmin key, profile, history and interval settings. Allow one scheduler only. Prefer the previous standalone worker invocation where available. If a rollback requires the older combined runtime, its original credential-scoping risk returns until the isolated worker is restored. Record the exception and keep the rollback window short.
- Keep the existing database and migrated data in place on an image rollback. Never reset jobs, rewind cursors or run destructive schema reversal. Restore from the verified backup only for a separately assessed data integrity incident. See [backup and recovery](BACKUP-RECOVERY.md).

Initial users and Viewer provisioning run from the operator image using `npm --prefix /app/operator run db:provision` or `node /app/operator/scripts/provision-viewer.mjs`. Password recovery uses `node /app/operator/scripts/reset-password.mjs`. [Provisioning input](../../README.md#initial-users-and-account-recovery)

Before promoting a build from staging, follow the [reviewed version and release workflow](../releases/README.md). Record the approved commit and image digests in the operator record.
