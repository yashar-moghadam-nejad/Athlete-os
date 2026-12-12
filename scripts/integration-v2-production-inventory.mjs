import {createHmac, randomBytes} from "node:crypto";
import {createRequire} from "node:module";
import {readFileSync, writeFileSync} from "node:fs";
import {setTimeout as delay} from "node:timers/promises";
import {pathToFileURL} from "node:url";

const scope = ["schema", "races", "body", "records", "fit_records", "archives", "samples", "fit_files"];
const jsonTypes = ["null", "boolean", "number", "string", "array", "object"];
const knownSampleRoots = {
  detail: {split: ["splitSummaries", -1]},
  heart: {heartRate: ["heartRateValues", -1]},
  hrv: {hrv: ["hrvReadings", -1]},
  sleep: {nap: ["dailyNapDTOS", -1]},
  sleep_context: {nap: ["napDetails", -1]},
};

const token = segment => segment === "[]" ? -1 : /^\[\d+\]$/.test(segment) ? Number(segment.slice(1, -1)) : segment;
const label = path => path.length ? path.map(part => part === -1 ? "[]" : typeof part === "number" ? "[" + part + "]" : part).join(".") : "$";
const quote = name => '"' + name.replaceAll('"', '""') + '"';
const relation = name => '"public".' + quote(name);

function shapeLedger(definition, key, deadline, review) {
  const fingerprint = (...parts) => createHmac("sha256", key).update(JSON.stringify(parts)).digest("hex");
  let newPaths = 0, bytes = 0;
  const groups = new Map();
  const documented = new Map();
  function remember(id, details) {
    if (review) review.set(id, details);
    return id;
  }
  function add(surface, dataset, series) {
    const registered = Object.hasOwn(definition.paths, dataset) ? definition.paths[dataset] : undefined;
    const isFitSeries = registered && dataset === "fit" && series !== undefined &&
      Object.hasOwn(registered, series + ".[]");
    const sampleRoot = Object.hasOwn(knownSampleRoots, dataset) && Object.hasOwn(knownSampleRoots[dataset], series)
      ? knownSampleRoots[dataset][series] : undefined;
    const knownSeries = Boolean(isFitSeries || sampleRoot);
    const groupId = JSON.stringify([surface, dataset, series]);
    if (groups.has(groupId)) return groups.get(groupId);
    if (groups.size >= 4096) throw Error("group_budget");
    const documentationKey = JSON.stringify([surface === "archives", dataset]);
    let docs = documented.get(documentationKey);
    if (!docs) {
      docs = new Map();
      documented.set(documentationKey, docs);
    }
    function learn(path, classification, expected) {
      docs.set(JSON.stringify(path), {path: label(path), classification,
        ...(expected ? {projection_type: expected} : {})});
    }
    const aliases = surface !== "archives" ? [[]] : dataset === "fitness" ? [[-1, "generic"], [-1, "cycling"]]
      : ["activity", "catalog"].includes(dataset) ? [[-1]] : [[]];
    if (registered && !docs.size) {
      for (const prefix of aliases) {
        for (let length = 1; length <= prefix.length; length++) learn(prefix.slice(0, length), "internal");
        for (const [field, classification] of Object.entries(registered)) {
          const path = field.split(".").map(token);
          if (dataset === "fit" && path[1] === -1) learn([path[0]], "internal");
          learn([...prefix, ...path], classification, definition.projections[dataset]?.[field]);
        }
      }
    }
    const entries = new Map();
    const group = {
      surface,
      ...(registered ? {dataset} : {dataset_id: fingerprint("dataset", dataset)}),
      ...(series === undefined ? {} : knownSeries ? {series} : {series_id: fingerprint("series", dataset, series)}),
      rows: 0, sql_null: 0, skipped: 0, paths: [],
    };
    if (!registered) remember(group.dataset_id, {dataset});
    if (group.series_id) remember(group.series_id, {dataset, series});
    const result = {
      group,
      observe(text, skipped) {
        group.rows++;
        if (skipped) { group.skipped++; return; }
        if (text === null) { group.sql_null++; return; }
        const prefix = series === undefined ? [] : sampleRoot ?? [series, -1];
        const node = JSON.parse(text);
        let visits = 0;
        function visit(value, path) {
          if (++visits > 2_000_000 || path.length > 72) throw Error("shape_budget");
          if (visits % 1024 === 0) deadline();
          const type = value === null ? 0 : Array.isArray(value) ? 4 : jsonTypes.indexOf(typeof value);
          const id = JSON.stringify(path);
          let entry = entries.get(id);
          if (!entry) {
            if (++newPaths > 48_000 || (bytes += Buffer.byteLength(id)) > 8 * 1024 * 1024) throw Error("path_budget");
            const known = path.length ? docs.get(id) : {path: "$", classification: "internal"};
            entry = {
              ...(known ?? {path_id: fingerprint("path", dataset, path), classification: "unverified"}),
              types: Object.fromEntries(jsonTypes.map(name => [name, 0])),
            };
            if (entry.path_id) remember(entry.path_id, {dataset, segments: path});
            entries.set(id, entry);
            group.paths.push(entry);
          }
          entry.types[jsonTypes[type]]++;
          if (type === 4) {
            const tuple = dataset === "heart" && path.length === 2 && path[0] === "heartRateValues" && path[1] === -1;
            for (let i = 0; i < value.length; i++) visit(value[i], [...path, tuple ? i : -1]);
          } else if (type === 5) {
            for (const name of Object.keys(value)) visit(value[name], [...path, name]);
          }
        }
        visit(node, prefix);
      },
    };
    groups.set(groupId, result);
    return result;
  }
  return {add, fingerprint, remember, groups};
}

const catalog = `
SELECT n.nspname AS schema, c.relname AS relation, c.relkind AS kind, c.relrowsecurity AS rls,
       a.attname AS column, format_type(a.atttypid, a.atttypmod) AS type, a.attnotnull AS required
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
LEFT JOIN pg_attribute a ON n.nspname='public' AND c.relname=ANY($1::text[])
                        AND a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped
WHERE c.relkind IN ('r','p','f','m','v')
  AND n.nspname NOT IN ('pg_catalog','information_schema') AND n.nspname !~ '^pg_(toast|temp)'
ORDER BY n.nspname,c.relname,a.attnum
LIMIT 10001`;

function inspectRelations(rows, definition, ledger) {
  if (rows.length === 10001) throw Error("schema_budget");
  const expected = new Map(Object.entries(definition.relations).filter(([, columns]) => columns));
  const result = {tables: {}, excluded_tables: [], unclassified_relations: [], discrepancies: 0};
  const unknown = new Set();
  const observedType = type => /^(?:uuid|text|jsonb?|bytea|boolean|smallint|integer|bigint|real|double precision|date|character(?: varying)?(?:\(\d+\))?|timestamp(?:\(\d+\))? (?:with|without) time zone)(?:\[\])?$/.test(type)
    ? {observed_type: type} : {type_id: ledger.remember(ledger.fingerprint("type", type), {type})};
  for (const row of rows) {
    const {schema, relation: table, kind, rls, column, type, required} = row;
    if (schema !== "public" || !Object.hasOwn(definition.relations, table)) {
      const id = ledger.fingerprint("relation", schema, table);
      unknown.add(ledger.remember(id, {schema, relation: table}));
    } else if (!expected.has(table)) {
      result.excluded_tables.push(table);
    } else {
      const report = result.tables[table] ??= {columns: {}, missing: [], unclassified_columns: [], ordinary_table: kind === "r", rls};
      const columns = expected.get(table);
      if (!column) continue;
      const field = Object.hasOwn(columns, column) ? columns[column] : undefined;
      if (!field) {
        report.unclassified_columns.push({column_id: ledger.remember(ledger.fingerprint("column", table, column), {table, column}),
          ...observedType(type), nullable: !required});
      } else {
        const matches = type === field.type && required === !field.nullable;
        report.columns[column] = {...field, nullable: !required, matches,
          ...(type === field.type ? {} : observedType(type))};
      }
    }
  }
  for (const [table, columns] of expected) {
    const report = result.tables[table];
    if (!report) { result.discrepancies++; continue; }
    report.missing = Object.keys(columns).filter(column => !Object.hasOwn(report.columns, column));
    result.discrepancies += report.missing.length + report.unclassified_columns.length + Number(!report.ordinary_table || report.rls) +
      Object.values(report.columns).filter(column => !column.matches).length;
  }
  result.unclassified_relations = [...unknown].sort();
  result.discrepancies += unknown.size;
  return result;
}

const subjects = {
  races: {table: "races", owner: "athlete_id", keys: ["race_date", "id"], limit: 128},
  body: {table: "body_analyses", owner: "athlete_id", keys: ["test_date", "id"], payload: "values", cap: 1048576, limit: 4},
  records: {table: "garmin_records", keys: ["dataset", "sourceKey"], payload: "data", cap: 2097152, limit: 4, fit: false},
  fit_records: {table: "garmin_records", keys: ["dataset", "sourceKey"], payload: "data", cap: 16777216, limit: 1, fit: true},
  archives: {table: "garmin_archives", keys: ["dataset", "sourceKey", "hash"], payload: "payload", cap: 2097152, limit: 4},
  samples: {table: "garmin_samples", keys: ["dataset", "sourceKey", "series", "ordinal"], payload: "attributes", cap: 8192, limit: 256},
  fit_files: {table: "garmin_file_links", keys: ["activityId", "hash"], limit: 128},
};

function pageQuery(subject, columns, athleteId, cursor) {
  const {table, owner = "athleteId", keys, payload, cap, limit, fit} = subject;
  const quotedKeys = keys.map(quote);
  const position = cursor ? `AND (${quotedKeys.join(",")}) > (${keys.map((_, i) => "$" + (i + 2)).join(",")})` : "";
  const filter = fit === true ? "AND dataset = 'fit'" : fit === false ? "AND dataset <> 'fit'" : "";
  const fields = Object.keys(columns).filter(name => columns[name].nullable);
  const selected = [...new Set([...keys, ...fields, ...(payload ? [payload] : [])])].map(quote);
  const counts = fields.map((name, i) => `(${quote(name)} IS NULL) AS null_${i}`);
  const returnedKeys = quotedKeys.map(name => `${name}::text AS ${name}`);
  const contents = payload ? `, CASE WHEN pg_column_size(${quote(payload)}) <= ${cap}
    THEN CASE WHEN octet_length(${quote(payload)}::text) <= ${cap} THEN ${quote(payload)}::text END END AS value_text` : "";
  const text = `WITH page AS MATERIALIZED (
    SELECT ${selected.join(",")} FROM ${relation(table)}
    WHERE ${quote(owner)}=$1::uuid ${filter} ${position} ORDER BY ${quotedKeys.join(",")} LIMIT ${limit}
  ) SELECT ${[...returnedKeys, ...counts].join(",")} ${contents}
    FROM page ORDER BY ${quotedKeys.map(key => "page." + key).join(",")}`;
  return {text, values: [athleteId, ...(cursor ?? [])], fields};
}

async function verifySamplePlan(query, text, values) {
  const [explained] = await query("EXPLAIN (FORMAT JSON) " + text, values);
  function indexed(node) {
    return (node["Relation Name"] === "garmin_samples" &&
      ["Index Scan", "Index Only Scan"].includes(node["Node Type"]) &&
      typeof node["Index Cond"] === "string" && node["Index Cond"].includes('"athleteId"')) ||
      (node.Plans ?? []).some(indexed);
  }
  if (!indexed(explained["QUERY PLAN"][0].Plan)) throw Error("sample_plan");
}

export async function collectInventory(db, definition, {athleteId, key, section = "all", review, pace = 25, maxMs = 600_000}) {
  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(athleteId) || !["all", ...scope].includes(section)) {
    throw Error("invalid_scope");
  }
  const deadlineAt = performance.now() + maxMs;
  const deadline = () => { if (performance.now() > deadlineAt) throw Error("elapsed_budget"); };
  const query = async (text, values) => { deadline(); return (await db.query(text, values)).rows; };
  const ledger = shapeLedger(definition, key, deadline, review);
  const report = {format: 1, registry_revision: definition.revision, section, snapshot: "repeatable_read",
    started_at: new Date().toISOString(), schema: null, surfaces: {}, groups: [], complete: false};
  await db.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
  try {
    await db.query("SET LOCAL search_path = pg_catalog");
    await db.query("SET LOCAL DateStyle TO ISO, YMD");
    await db.query("SET LOCAL max_parallel_workers_per_gather = 0");
    await db.query("SET LOCAL statement_timeout = '1500ms'");
    await db.query("SET LOCAL lock_timeout = '500ms'");
    await db.query("SET LOCAL idle_in_transaction_session_timeout = '15s'");
    const [mode] = await query("SELECT current_setting('transaction_read_only') AS readonly, current_setting('transaction_isolation') AS isolation");
    if (mode.readonly !== "on" || mode.isolation !== "repeatable read") throw Error("transaction_mode");
    await db.query("SET LOCAL row_security = off");
    const tables = Object.keys(definition.relations).filter(table => definition.relations[table]);
    report.schema = inspectRelations(await query(catalog, [tables]), definition, ledger);
    if (section !== "schema") {
      const [found] = await query('SELECT TRUE AS found FROM "public"."athlete_profiles" WHERE id=$1::uuid', [athleteId]);
      if (!found?.found) throw Error("scope_not_found");
      for (const name of section === "all" ? scope.slice(1) : [section]) {
        const subject = subjects[name];
        const cols = report.schema.tables[subject.table];
        if (!cols?.ordinary_table || cols.rls || cols.missing.length || Object.values(cols.columns).some(col => !col.matches)) {
          report.surfaces[name] = {blocked: "schema_mismatch"};
          continue;
        }
        const stats = report.surfaces[name] = {rows: 0, sql_null_by_column: {}};
        const hashes = new Set();
        let checkSamples = false;
        if (name === "samples") {
          const [heap] = await query(`SELECT pg_relation_size('"public"."garmin_samples"'::regclass) > 4194304 AS large`);
          checkSamples = heap.large;
          stats.plan = checkSamples ? "athlete_index_required" : "small_relation";
        }
        let cursor, page = 0;
        for (;;) {
          const {text, values, fields} = pageQuery(subject, definition.relations[subject.table], athleteId, cursor);
          if (checkSamples && page < 2) await verifySamplePlan(query, text, values);
          const rows = await query(text, values);
          page++;
          for (const field of fields) stats.sql_null_by_column[field] ??= 0;
          for (const row of rows) {
            stats.rows++;
            for (let i = 0; i < fields.length; i++) stats.sql_null_by_column[fields[i]] += Number(row["null_" + i]);
            if (name === "fit_files") {
              if (hashes.size >= 100_000 && !hashes.has(row.hash)) throw Error("file_budget");
              hashes.add(row.hash);
            }
            if (subject.payload) {
              const sqlNull = row["null_" + fields.indexOf(subject.payload)] === true;
              ledger.add(name, row.dataset ?? name, row.series).observe(row.value_text, row.value_text === null && !sqlNull);
            }
          }
          if (rows.length < subject.limit) break;
          cursor = subject.keys.map(column => rows.at(-1)[column]);
          await delay(pace);
        }
        if (name === "fit_files") {
          const files = report.schema.tables.garmin_files;
          if (!files?.ordinary_table || files.rls || files.missing.length ||
            Object.values(files.columns).some(col => !col.matches)) stats.blocked = "file_schema_mismatch";
          else {
            const values = [...hashes];
            stats.distinct_linked_files = values.length;
            stats.file_rows = 0;
            for (let i = 0; i < values.length; i += 128) {
              const [row] = await query('SELECT count(*)::int AS n FROM "public"."garmin_files" WHERE hash=ANY($1::bpchar[])',
                [values.slice(i, i + 128)]);
              stats.file_rows += row.n;
              await delay(pace);
            }
            if (stats.file_rows !== values.length) stats.blocked = "missing_linked_files";
          }
        }
      }
    }
    report.groups = [...ledger.groups.values()].map(({group}) => group);
    report.unclassified_paths = report.groups.reduce((n, group) => n + group.paths.filter(path => path.path_id).length, 0);
    report.opaque_groups = report.groups.filter(group => group.dataset_id || group.series_id).length;
    report.projection_type_conflicts = report.groups.reduce((n, group) => n + group.paths.filter(path => path.projection_type &&
      Object.entries(path.types).some(([type, count]) => type !== "null" && type !== path.projection_type && count > 0)).length, 0);
    report.complete = section === "all" && report.schema.discrepancies === 0 &&
      Object.values(report.surfaces).every(surface => !surface.blocked) && report.groups.every(group => !group.skipped);
    deadline();
    report.finished_at = new Date().toISOString();
    return report;
  } finally {
    await db.query("ROLLBACK");
  }
}

async function main() {
  const [section = "all", ...extra] = process.argv.slice(2);
  const {AOS_INVENTORY_ATHLETE: athleteId, OPERATOR_DATABASE_URL: dbUrl,
    AOS_INVENTORY_KEY_FILE: keyFile, AOS_INVENTORY_REVIEW_FILE: reviewFile} = process.env;
  if (typeof inventoryDefinition === "undefined" || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(athleteId ?? "") ||
      !dbUrl || extra.length || !["all", ...scope].includes(section) || (reviewFile && !keyFile)) {
    process.stderr.write("Inventory requires the built bundle, authorized URL, athlete UUID and a valid section.\n");
    process.exitCode = 1;
    return;
  }
  const require = createRequire(import.meta.url);
  const {Client} = require(require.resolve("pg", {paths: ["/app/operator", new URL(".", import.meta.url).pathname]}));
  const key = keyFile ? readFileSync(keyFile) : randomBytes(32);
  if (key.length !== 32) throw Error("key_size");
  const db = new Client({connectionString: dbUrl, connectionTimeoutMillis: 2500, query_timeout: 3500,
    application_name: "athlete_os_v2_shape_inventory"});
  db.on("error", () => { /* An interrupted connection invalidates the run. */ });
  const review = reviewFile ? new Map() : undefined;
  let report;
  try {
    await db.connect();
    report = await collectInventory(db, inventoryDefinition, {athleteId, key, section, review});
  } finally {
    await db.end();
  }
  if (reviewFile) writeFileSync(reviewFile, JSON.stringify(Object.fromEntries(review)) + "\n", {flag: "wx", mode: 0o600});
  process.stdout.write(JSON.stringify(report) + "\n");
  if (!report.complete || report.unclassified_paths || report.opaque_groups || report.projection_type_conflicts) process.exitCode = 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await main();
  } catch (error) {
    const reasons = {57014: "statement deadline", "55P03": "lock deadline", "42501": "reader grants",
      elapsed_budget: "run deadline", group_budget: "dataset or series cap", path_budget: "distinct path cap",
      shape_budget: "document shape cap", sample_plan: "sample index plan", scope_not_found: "athlete scope", schema_budget: "catalog cap"};
    const identifier = error?.code ?? error?.message;
    const reason = Object.hasOwn(reasons, identifier) ? reasons[identifier] : "connection, configuration or collection error";
    process.stderr.write("Inventory stopped (" + reason + "). No report was exported.\n");
    process.exitCode = 1;
  }
}
