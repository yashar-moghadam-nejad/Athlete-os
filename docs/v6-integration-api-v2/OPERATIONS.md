# Release, backfill and rollback

This draft does not authorize deployment, production schema changes, historical reads or writes, credential issuance or live Garmin export. Require owner approval of the reviewed commit, database change, data handling rights and an isolated performance/coverage report.

## Additive release procedure

1. Confirm V1 and worker regression evidence, V2 acceptance status, operator access and database backup/restore verification.
2. Apply the reviewed migrations with the existing approved operator tooling ahead of the application rollout. The new keyset indexes may take locks when built. Check relation sizes and available lock windows before applying. Use the existing web and worker roles. No new service, direct database access or runtime credential is required.
3. Deploy the reviewed application through the existing Darkube release workflow. Validate application and worker health, V1 with a scoped credential and all seven V2 paths with synthetic data. Live V2 defaults to disabled and requires explicit activation and a separate authorized credential.
4. Proceed with optional historical repair only under a distinct approval. Retain the published scope and coverage status until verified.

## Historical sleep context

The worker now records a separate `sleep_context` row for each valid source day, even when Garmin has no complete sleep. Source-day date, observed clock time and the next-day recommendation target are different concepts. No normal API read touches archives. Reprocessing is needed for archive-only days outside the normal worker overlap. The migration adds an indexed exact-day latest sleep archive lookup.

From a trusted checkout of the reviewed commit with the pinned Node dependencies and generated Prisma client, provide the existing authorized operator connection for the invocation. Run:

```sh
node scripts/integration-v2-sleep-backfill.mjs ATHLETE_UUID FROM_YYYY-MM-DD TO_YYYY-MM-DD
```

This reports only counts and defaults to dry run. The same command with `--apply` persists independently reviewed changes. At most seven days per invocation, serialized one date per transaction, 1.5 s statement and 0.5 s lock timeout. The 512 KiB per-archive payload cap fails closed into an oversized count. The writer locks the same athlete connection as the worker and skips equal/older revisions. Re-running a partially completed batch is safe. Confirm day counts and reconcile oversized/no-context counts before claiming historical coverage. Run outside a sync load spike. Keep runtime roles and secrets out of the trusted checkout and logs.

## Rollback

Disable live V2 and revoke V2 grants through owner settings. Revert to the previously approved application build. Additive indexes, version defaults and normalized sleep-context rows can remain during rollback. Older workers and V1 ignore the extra dataset. Removal of rows, indexes or version columns is a separate reviewed migration. Do not edit historical migrations or restore an older snapshot over newer unrelated data.
