# CP-04 production inventory

## Evidence carried forward

The December 10 investigation in [SPEC.md](SPEC.md) established 90 decoded FIT sources, 40 series and 818,351 indexed samples with exact attribute parity in that snapshot. Reuse those results for historical integrity. The inventory reads stored shape and does not repeat FIT decoding, archive-to-record value comparisons, the Heart parity investigation, or the sleep recovery assessment.

PR #82 retained a schema-only ledger with exact paths and observed types for 958 of the 1,580 paths reported by its December 7 scan. The path crosswalk uses the same dataset and path, translating the older `null` array marker to `[]`. It matched 419 paths already in the V6 matrix. The other 539 are now explicit, withheld decisions with historical type evidence in [historical-paths.json](historical-paths.json). The overlap preserves PR #85's current decisions. [Original shape ledger](https://github.com/yashar-moghadam-nejad/Athlete-os/blob/57859d68cfa96a22e6ec380f0431e9a2b10729e9/docs/integrations/v6/observed-shape-review.json)

| Dataset | Historical paths cross-referenced | Already in V6 | Added as withheld |
|---|---:|---:|---:|
| activity | 120 | 120 | 0 |
| detail | 123 | 120 | 3 |
| fit | 506 | 16 | 490 |
| fitness | 2 | 0 | 2 |
| health | 92 | 87 | 5 |
| heart | 4 | 4 | 0 |
| hrv | 14 | 14 | 0 |
| sleep | 97 | 58 | 39 |
| **Total** | **958** | **419** | **539** |

Reuse the December 8 assessment of the 28 archived shape differences for its observed scope. Two were fitness wrapper or null-only paths, and the other 26 were Heart or Sleep paths with an additional null type. Its findings on local clocks, bounded running aliases, and sleep qualifiers remain dated evidence for semantic review. These reports come from earlier local collections with a different registry and do not supply a current complete manifest. [Archive shape evidence](https://github.com/yashar-moghadam-nejad/Athlete-os/blob/57859d68cfa96a22e6ec380f0431e9a2b10729e9/docs/integrations/v6/ARCHIVE-SHAPE-EVIDENCE-1.4.2.md) · [Conditional evidence](https://github.com/yashar-moghadam-nejad/Athlete-os/blob/57859d68cfa96a22e6ec380f0431e9a2b10729e9/docs/integrations/v6/CONDITIONAL-EVIDENCE-2.2.md)

## Collection scope

| Surface | Inventory |
|---|---|
| PostgreSQL catalog | All non-system relations checked for drift. Seven athlete-domain tables inventoried by physical column, SQL type, nullability and registry decision. ORM-only relationships stay in the Prisma matrix. Unknown names are fingerprinted for review. |
| Races and body | One athlete's race and body-analysis row counts; nullable-column counts and Body JSON paths and types. |
| Canonical records | Every stored dataset and record for that athlete, including undated catalog data, optional sleep context, FIT message arrays, and any unrecognized dataset. Whole JSON shapes include nested arrays and observed nulls. |
| Archives | Every retained athlete-scoped revision. JSON paths and types reported independently, including original activity/catalog array wrappers, generic/cycling fitness wrappers, and archive-only sleep. SQL NULL is counted separately from JSON null. |
| Indexed samples | Every dataset and series, including unknown FIT series, with path/type histograms in source coordinates, SQL-null counts and row counts. Heart tuple positions are retained. Other arrays use a repeatable element marker. |
| FIT links and files | Athlete-scoped link counts and distinct linked-file presence. The primary key is used for deduplicated file lookups. File and archive bytes are excluded by policy and never fetched. |

Accounts, credentials, authentication, user grants, security events, migration bookkeeping and Garmin job, connection and run tables are outside the analytical inventory. Their catalog entries are classified as excluded. The profile query verifies only existence of the selected athlete UUID. No row values, individual record dates, IDs, GPS values, or raw provider payloads leave the trusted terminal. Unknown field, series, dataset and relation names use keyed fingerprints. Type comparisons cover stored JSON kinds for published fields. Units, allowed code values, timestamp meaning and precision still require their existing semantic evidence.

## Prepare and run

Build in a trusted checkout of the reviewed PR commit with pinned dependencies already installed. Transfer the bundle and its checksum through an approved operator channel to a private, mode-0700 directory on the existing trusted host. The bundle uses the installed `pg` dependency in `/app/operator` on Darkube, or the checkout's dependency on a trusted isolated host. Production execution requires authorization for the selected athlete and environment. Use the existing authorized reader and access path. The reader needs catalog access, SELECT on the seven tables and SELECT on `athlete_profiles.id`. A replica or private restored production snapshot can be used when already available and accepted as the evidence source.

```bash
node scripts/build-integration-v2-inventory.mjs > aos-v2-inventory.mjs
node --check aos-v2-inventory.mjs
sha256sum aos-v2-inventory.mjs > aos-v2-inventory.mjs.sha256
```

From that private directory, use the authorized read-only URL and the intended athlete UUID from the operator's secure records. Run one collector when sync and application load are low.

```bash
(
  set +x
  umask 077
  sha256sum -c aos-v2-inventory.mjs.sha256 || exit
  run_dir=$(mktemp -d ./inventory.XXXXXXXX) || exit
  node -e 'process.stdout.write(require("node:crypto").randomBytes(32))' > "$run_dir/shape.key" || exit
  read -r -s -p 'Authorized read-only database URL: ' OPERATOR_DATABASE_URL
  printf '\n'
  read -r -s -p 'Athlete UUID: ' AOS_INVENTORY_ATHLETE
  printf '\n'
  export OPERATOR_DATABASE_URL AOS_INVENTORY_ATHLETE
  export AOS_INVENTORY_KEY_FILE="$run_dir/shape.key"
  export AOS_INVENTORY_REVIEW_FILE="$run_dir/private-review-map.json"
  timeout --signal=INT --kill-after=5s 615s node --max-old-space-size=256 aos-v2-inventory.mjs all > "$run_dir/inventory.json"
  result=$?
  printf 'Inventory exit %s. Sanitized report: %s/inventory.json\n' "$result" "$run_dir"
)
```

Only `inventory.json` is intended for sharing in the authorized review. Keep the key and private review map local. The map contains unknown schema keys and types so the operator can reconcile fingerprints against known schemas without sharing arbitrary source keys. A retained 32-byte key correlates fingerprints across runs of this collector. Keyed fingerprints from a different collector or key are separate evidence.

## Resource limits and failure handling

The collector opens one serial connection and one repeatable-read, read-only snapshot. SQL uses athlete-scoped keyset pages without OFFSET. It rolls back after collection. Per-statement and lock deadlines are 1.5 s and 0.5 s, the idle transaction deadline is 15 s, and the run budget is 10 min. Parallel query workers are disabled for the session. A large samples heap must use an athlete-bound index in both initial and continued-page plans, verified with EXPLAIN without ANALYZE. There is a 25 ms pause between pages.

Pages contain at most 128 races or file links, four body/canonical/archive rows, one decoded FIT record, or 256 sample rows. Per-document caps are 1 MiB for body, 2 MiB for canonical and archive JSON, 16 MiB for decoded FIT and 8 KiB for sample attributes. The collector caps paths, groups and document traversal as well. If the limits prevent full collection, record the affected surface and keep the gate open. Use the existing approved isolated snapshot for oversized or slow sources, with a reviewed bound appropriate to that host.

| Result | Meaning |
|---|---|
| Exit 0 | All surfaces scanned in one snapshot, with no new fingerprints or flagged projection type conflicts. The report still requires review. |
| Exit 2 | Report available. Check `complete`, `schema.discrepancies`, `skipped`, `unclassified_paths`, `opaque_groups` and `projection_type_conflicts`. A complete scan may still need classification. |
| Exit 1 or timeout | Collection stopped. An empty or partial output is unusable as completion evidence. Use `schema`, `races`, `body`, `records`, `fit_records`, `archives`, `samples` or `fit_files` in place of `all` for an authorized diagnostic run. Individual reports are separate snapshots. |

## Close CP-04

1. Record the reviewed bundle SHA-256, registry revision, snapshot source and sanitized report digest. Verify `section` is `all`, `complete` is true, the schema has no unresolved discrepancies, every surface returned, and no document was skipped. Compare snapshot counts with the December 10 baseline and explain changes or differing path conventions. Compare archive, canonical and series denominators independently.
2. Reconcile each observed path and type against the current matrix and the dated historical evidence. Resolve new fingerprints locally. Publish a safe schema name only after privacy review, or retain an explicit fingerprint-based private or unverified decision. Verify storage types for every allowed projection. Quarantine type conflicts and opaque FIT extensions unless authoritative evidence supports a change.
3. Attach sanitized counts and counts by decision to the ledger. Update the machine-readable matrix and run the permanent coverage check and disposable inventory validation. Mark CP-04 PASS only once all observed fields have explicit reviewed dispositions and the evidence is reproducible. Rollout, live activation and historical recovery remain separate release gates.

## Verified December 12 snapshot and resume point

The owner-provided Base64/gzip report independently decoded to 477,314 bytes, SHA-256 `d7e7a5ab4d0d8026efa7576875d14cffb4a37a0e9dbd76215fa3b662b9f9bf8b`; registry `ad8a6eeaf7ed9458fed5694f7cdff54cd0996eaa`. All seven surfaces and the schema were collected in one repeatable-read snapshot. Group/surface row counts reconcile, with zero skipped documents or schema discrepancies. See [production reconciliation](production-reconciliation.json) for exact redacted dispositions and counts. All 905 FIT indexed path/type histograms match the decoded FIT inventory; this is aggregate shape evidence, not value-level parity.

| Denominator | Dec 10 | Dec 12 | Delta |
|---|---:|---:|---:|
| Garmin canonical rows (all datasets) | 989 | 1008 | +19 |
| Retained archives | 2020 | 2088 | +68 |
| FIT records | 90 | 93 | +3 |
| FIT indexed samples | 818351 | 826970 | +8619 |
| FIT series | 40 | 40 | 0 |
| Heart indexed samples (historical reported count) | 49253 | 50852 | +1599 |

Current FIT links: 93; distinct linked files and corresponding file rows: 91. Do not equate link counts with unique files or infer per-source completeness from aggregates. Current all-dataset sample count is 883477 = FIT 826970 + Heart 50852 + HRV 5503 + detail 152. Archive SQL-null payload count is 375, distinct from skipped documents. The row changes are consistent with subsequent sync, but precise row-level causal attribution is not available in sanitized aggregate evidence. No repeat scan is required for path resolution. Use the original local map/key and existing report only, disclose approved schema candidates or retain fingerprint-only withholding. The actual matrix and final CI gate are now complete.

The operator-local resolver subsequently identified all 15 fingerprints without disclosing keys or provider values. The named decisions are in `production-paths.json`; no further operator collection or matching is required for this report. Historical observation counts remain unchanged. The two event type conflicts remain visible as historical raw observations, with the numeric variant explicitly withheld by existing typed projection. Prior live-mode synthetic HTTP validation passed at `19c0680`.

## CP-04 acceptance

The prior operator handoff recorded collector bundle SHA-256 `8e54626b9026ca1f470b11654a6698944e334dc968dd9de45420e7be6db8113c` and a successful local checksum check; the bundle bytes were not independently rehashed in this session. The sanitized report itself was independently verified. All 15 stable paths are present in the exact regenerated 4,002-path registry. Permanent registry checks, disposable inventory, and full synthetic HTTP/resource/security tests passed at `2bc8f9f` ([Setup validation](https://github.com/yashar-moghadam-nejad/Athlete-os/actions/runs/48945426158), [Dependency audit](https://github.com/yashar-moghadam-nejad/Athlete-os/actions/runs/48945426165)). CP-04 is PASS for shape classification and explicit quarantine. No new public projection, no rerun of production collection and no production write. Historical and current value-level parity are distinct claims.
