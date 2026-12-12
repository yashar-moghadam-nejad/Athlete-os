# Decisions

- Reuse open issue #81. Closed, unmerged PR #82 targets a different head and is historical evidence. Its claims do not establish this branch's behavior.
- Use the owner-specified branch name as the task-specific exception to the repository's issue-number convention.
- Preserve the supplied specification byte-for-byte in SPEC.md. Keep its numerical observations distinct from synthetic and source validation.
- Treat public response DTOs, shipped producer fields and the pinned FIT SDK as the reviewable source denominator. Historical record and path totals are distinct evidence. Unknown semantics and privacy-sensitive fields remain outside publication.
- Scope all credential, entity and cursor operations. Encrypt public references and cursors to avoid revealing provider IDs and raw compound keys. Document the lifetime and stability limits for consumers.
- Use bounded candidate reads before filtering and aggregation. Access FIT by activity, file and ordinal. Keep recorded zero, explicit null, invalid/missing values and withheld fields distinct.
- Normalize sleep context at ingest. Use a separate opt-in operator repair for historical days, with exact-day archive access, bounded payloads and idempotent writes.
- Keep V2 live activation opt-in and V1 credentials in their prior scope namespace. Require a production shape reconciliation and owner-approved operational changes before release.
