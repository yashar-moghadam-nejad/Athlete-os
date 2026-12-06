# Backup and recovery

Use encrypted PostgreSQL backups from the existing trusted backup tooling. Include schema, migration history, accounts, profile/assignments, race and body records, Garmin connection, checkpoint jobs, raw revisions, normalized records, complete samples, file metadata, links and original FIT bytes. Manage environment secrets separately in the existing secret store. A backup can contain location and health information, so limit access and retention to the owner’s accepted requirements and applicable provider terms.

Agree on a recovery point with the owner. For this single-workspace application, a daily backup plus an on-demand pre-migration backup is a practical starting point. Verify periodic restores in a disposable, access-controlled environment. Record backup age, restore time and integrity results. Use the infrastructure backup method for hosted recovery.

On a synthetic local PostgreSQL instance only, the following commands demonstrate PostgreSQL logical backup and verification. Use loopback URLs for two distinct disposable databases and an owner-private dump location. The restore destination starts empty.

```sh
pg_dump --format=custom --no-owner --file="$BACKUP_FILE" "$SOURCE_DATABASE_URL"
pg_restore --exit-on-error --no-owner --dbname="$RESTORE_DATABASE_URL" "$BACKUP_FILE"
DATABASE_URL="$RESTORE_DATABASE_URL" npm run check:db
```

Compare migration versions, required table counts, athlete relationships and representative FIT SHA-256 values between source and restore. Verify a synthetic sign-in and scoped reads if rehearsing app recovery. Leave worker execution disabled until state, credentials and any pending jobs have been reviewed. On a failed migration, retain the prior image, inspect the migration record and rehearse a forward fix or backup restore on a separate database. A live recovery requires explicit owner authorization.
