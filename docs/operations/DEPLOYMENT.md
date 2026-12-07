# Darkube deployment and recovery

The supported single-application rollout uses the existing Darkube application and PostgreSQL database. Preserve the database, Garmin profile binding, key, jobs and cursors. The web process listens on port 3000.

## Single-application Darkube deployment

Build the `staging` target and run **one replica** on port 3000 with its image entrypoint and command unchanged. The image uses tini and a root supervisor solely to start the web process as UID 1000 and Garmin scheduler children as UID 1001. The supervisor retains the platform-injected environment; both children receive explicit allowlists. Do not set a Darkube `runAsUser` override: it would prevent the required UID separation. Keep privileged mode off, disable privilege escalation and drop all capabilities except `SETUID`, `SETGID` and `KILL` so the supervisor can switch UIDs and stop both children. Do not mount writable host paths, the Docker socket or shared secret files. Use the existing PostgreSQL database and HTTPS ingress. `/api/health` is the liveness endpoint.

Set these Darkube variables on the **same application**: `DATABASE_URL` (existing URL, or web role URL), `AUTH_SECRET` (existing), `AUTH_URL` (exact public HTTPS origin), `AUTH_TRUST_HOST=true` only behind verified trusted ingress, `GARMIN_SCHEDULER_ENABLED=true`, `GARMIN_PERSONAL_API_KEY` (existing secret), `GARMIN_PROFILE_ID` (existing), and `GARMIN_TERMS_CONFIRMED=true`. Optional existing variables are `GARMIN_HISTORY_START`, `GARMIN_OVERLAP_DAYS`, `GARMIN_SYNC_INTERVAL_MINUTES`, `GARMIN_SYNC_CONFIGURED`, `READINESS_TOKEN`, and `AUTH_TRUST_CLIENT_IP` (only with trusted ingress). `WEB_DATABASE_URL` and `WORKER_DATABASE_URL` optionally override `DATABASE_URL` with separate restricted PostgreSQL roles; set both when using role separation. The supervisor passes only authentication and probe settings to web, and only Garmin settings to worker. Do not set `NODE_OPTIONS`; it is not passed to either child.

PR #72 itself needs no new schema migration, but the prior security release requires `202612060001_auth_sessions` and `202612060002_security_events`. If not applied, authentication fails. Use the root-only manual workflow below to apply any pending checked-in migrations; do not assume a successful image build migrated the database. Retain the current database, users, histories, jobs, leases, fences and cursors. Before rollout, record the old image digest, backup status and scheduler state. Stop any independent worker or manual scheduler, then deploy one replica of this image. The database advisory lock rejects overlapping sync attempts during the handoff; old leases expire normally. Verify `/api/health`, sign-in/session revocation, worker lock and cursor progress, and that only one scheduler remains. If the new image fails, restore the previous reviewed image and its compatible environment with the scheduler disabled until a single approved scheduler is available. Do not reverse migrations or reset sync state. Rotating `AUTH_SECRET` is required if rolling back to a build before revocable sessions.

The web UID cannot read the root supervisor or worker process environment through `/proc` under normal Linux ptrace access rules. The key is not placed in process arguments, files or structured application logs. This is less isolation than separate containers: the root supervisor holds both sets of secrets, the image contains both code paths, and an unsafe container runtime with privileged mode, shared process UID, broad capabilities or permissive proc access defeats the boundary. Verify Darkube's actual UID, capability, `no_new_privs` and proc policy on a synthetic deployment before accepting it. If the runtime cannot run the root supervisor and distinct unprivileged children with ordinary proc restrictions, there is no equivalent safe process boundary within this one-container design. Pause deployment and seek a platform-supported isolation option within the same paid application; if none exists, the security acceptance criterion remains unmet.

The existing `worker` and `operator` targets remain available for isolated maintenance and rollback. The single-app image also provides protected administrative tooling without another application. The older two-workload instructions below describe the stronger separate-container option and do not apply to this one-application rollout.

## Manual administration in the existing Darkube terminal

The staging image packages the pinned Prisma CLI, generated client, complete migration history and account tools under `/opt/athlete-admin` (root:root, mode 0700). The worker closure stays at `/app/operator`; it is not the administrative directory. Web UID 1000 and worker UID 1001 cannot traverse the admin directory. No migration runs on startup.

Use a trusted root terminal on the existing application. Confirm the image digest, target database/schema, recent verified backup and authorized database identity before any write. The launcher uses the existing `DATABASE_URL` only for a shared-URL deployment. If either scoped runtime URL is set, or the shared URL lacks DDL permissions, supply an authorized owner/migration connection temporarily in the terminal:

```bash
read -r -s -p "Operator database URL: " OPERATOR_DATABASE_URL; echo
export OPERATOR_DATABASE_URL
```

Never put this elevated URL in application/project ENV, shell history, arguments, or logs. Unset it when finished. Do not copy production credentials to GitHub. A shared DB owner credential in both runtime processes remains a separate residual risk; scoped roles are preferable. With distinct roles, reapply the checked-in runtime grants using an authorized database-owner psql session after schema changes.

```bash
node /opt/athlete-admin/admin.mjs check-db
node /opt/athlete-admin/admin.mjs status
node /opt/athlete-admin/admin.mjs migrate
node /opt/athlete-admin/admin.mjs status
unset OPERATOR_DATABASE_URL
```

Before migrate, status may exit nonzero when pending migrations exist; inspect it rather than treating that as a failed deployment. Stop on any migration failure; do not reset the database or resolve migrations blindly. Prisma records applied migrations and repeated deploy is safe when the history is consistent. Verify the two security tables, sign-in and session revocation afterwards; no restart is normally required. The current two migrations are additive; never reverse them during image rollback.

Account operations use the same root-only launcher and protected JSON stdin. Replace each example filename with an actual root-only input file containing the documented JSON; prefer secure stdin without persistent files when possible. Never log passwords.

```bash
node /opt/athlete-admin/admin.mjs provision < /root/protected-initial-accounts.json
node /opt/athlete-admin/admin.mjs provision-viewer < /root/protected-viewer.json
node /opt/athlete-admin/admin.mjs reset-password < /root/protected-password-reset.json
```

Initial provisioning is only for an empty user database; Viewer provisioning creates an identity without grants. Password reset revokes prior sessions. The input contracts are in the [README](../../README.md#initial-users-and-account-recovery). Admin child processes receive only the authorized database URL and fixed non-secret environment; the root operator and root supervisor remain trusted.

## Separate-workload reference (requires an additional application)

The following procedure documents the stronger, independently deployed worker option. It is not the single-application rollout above.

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

## V5 integration rollout (owner approval required)

The additive migration `202612070001_integration_api` creates two integration tables without seeding credentials or permissions. After the approved image is available, follow the root-only manual administration workflow above and reapply `scripts/runtime-grants.sql` for scoped runtime roles; the Garmin worker receives no integration privileges. Do not start a second application. Verify authenticated synthetic API access and existing web login/scheduler before any live consent. No new Darkube secret is required for V5. Rollback: revoke integration credentials in Settings, remove the bridge secret from Sites, restore the previous image and compatible runtime environment, leave additive tables and all historical records intact. [Full instructions](../integrations/AI_INTEGRATION.md).
