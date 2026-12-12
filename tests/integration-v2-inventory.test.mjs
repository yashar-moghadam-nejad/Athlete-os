import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync, spawnSync} from "node:child_process";
import {randomUUID, randomBytes} from "node:crypto";
import {mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import pg from "pg";

test("operator inventory covers the pre-V2 schema, pages scoped rows and emits only sanitized shape", async () => {
  const dbUrl = new URL(process.env.AOS_INVENTORY_TEST_DATABASE_URL);
  assert.equal(dbUrl.pathname, "/athlete_os_inventory_test");
  assert.ok(["localhost", "127.0.0.1"].includes(dbUrl.hostname));
  const root = fileURLToPath(new URL("../", import.meta.url));
  const workspace = mkdtempSync(join(tmpdir(), "aos-inventory-"));
  const db = new pg.Client({connectionString: dbUrl.href});
  const owner = randomUUID(), other = randomUUID();
  const marker = "PRIVATE_EXAMPLE_DO_NOT_EXPORT";
  const hash = "a".repeat(64), secondHash = "b".repeat(64);
  try {
    await db.connect();
    for (const migration of readdirSync(join(root, "prisma/migrations")).filter(name => /^\d/.test(name) && name < "202612100001").sort()) {
      await db.query(readFileSync(join(root, "prisma/migrations", migration, "migration.sql"), "utf8"));
    }
    const addAthlete = async (id, name) => {
      const user = randomUUID();
      await db.query("INSERT INTO users (id,email,display_name,password_hash,role,updated_at) VALUES ($1,$2,$3,'fixture','ATHLETE',now())",
        [user, name + "@example.invalid", marker]);
      await db.query("INSERT INTO athlete_profiles(id,user_id,updated_at) VALUES($1,$2,now())", [id, user]);
      await db.query('INSERT INTO garmin_connections("athleteId") VALUES ($1)', [id]);
      return user;
    };
    const user = await addAthlete(owner, "inventory");
    await addAthlete(other, "other");
    await db.query(`INSERT INTO races(id,athlete_id,name,race_type,race_date,created_by,updated_by,updated_at)
      VALUES($1,$2,$3,'RUNNING','2026-12-01',$4,$4,now())`, [randomUUID(), owner, marker, user]);
    await db.query(`INSERT INTO body_analyses(id,athlete_id,test_date,device,"values",created_by,updated_by,updated_at)
      VALUES($1,$2,'2026-12-01',$3,$4,$5,$5,now())`, [randomUUID(), owner, marker, {weight: 80, clinic: marker}, user]);
    const addRecord = (id, dataset, key, payload) => db.query(`
      INSERT INTO garmin_records("athleteId",dataset,"sourceKey","observedAt","sourceHash",data)
      VALUES($1,$2,$3,now(),$4,$5)`, [id, dataset, key, hash, payload]);
    await addRecord(owner, "heart", marker, {calendarDate: {localDate: "2026-12-01"}, heartRateValues: [[1, 0], [2, null], [3, "missing"]], [marker]: 1234});
    await addRecord(owner, "fit", marker, {recordMesgs: [{heartRate: 60, 100: 42, 101: 43}], timeInZoneMesgs: [{timeInHrZone: [10, 20], hrZoneHighBoundary: [100, null]}], deviceSettingsMesgs: [{timeOffset: [0]}], 233: [{[marker]: [false]}]});
    await addRecord(owner, "constructor", marker, {spoofed: "tag"});
    await addRecord(other, "heart", "other", {other_athlete_field: 10});
    await db.query(`INSERT INTO garmin_samples("athleteId",dataset,"sourceKey",series,ordinal,attributes,value)
      SELECT $1,'heart',$2,'heartRate',n,'[1, 0]'::jsonb,0 FROM generate_series(0,519) AS n`, [owner, marker]);
    await db.query(`INSERT INTO garmin_samples("athleteId",dataset,"sourceKey",series,ordinal,attributes,value)
      VALUES($1,'fit',$2,'recordMesgs',0,'{"heartRate":60}',NULL),
            ($1,'fit',$2,'233',0,$3,NULL)`, [owner, marker, {[marker]: [false]}]);
    await db.query(`INSERT INTO garmin_archives("athleteId",dataset,"sourceKey",hash,bytes,payload) VALUES
      ($1,'fit',$2,$3,'deadbeef',NULL),
      ($1,'activity',$2,$3,'deadbeef','[{"activityId":1234}]'),
      ($1,'health',$2,$3,'deadbeef','null')`, [owner, marker, hash]);
    await db.query(`INSERT INTO garmin_files(hash,bytes,length) VALUES($1,'deadbeef',8),($2,'deadbeef',8)`, [hash, secondHash]);
    await db.query(`INSERT INTO garmin_file_links("athleteId","activityId",hash,"parserVersion",status) VALUES
      ($1,$2,$3,'1','decoded'),($1,'second',$3,'1','decoded'),($4,'other',$5,'1','decoded')`, [owner, marker, hash, other, secondHash]);

    await db.query(`INSERT INTO garmin_samples("athleteId",dataset,"sourceKey",series,ordinal,attributes)
      SELECT $1,'heart','other','heartRate',n,jsonb_build_object('other_athlete_field',repeat('x',300))
      FROM generate_series(0,20000) AS n`, [other]);
    await db.query("ANALYZE garmin_samples");
    const reader = "inventory_reader_" + randomBytes(6).toString("hex");
    const readerPassword = randomBytes(24).toString("hex");
    await db.query("CREATE ROLE " + reader + " LOGIN PASSWORD '" + readerPassword + "'");
    await db.query("GRANT SELECT (id) ON athlete_profiles TO " + reader);
    await db.query(`GRANT SELECT ON races, body_analyses, garmin_records, garmin_archives,
      garmin_samples, garmin_file_links, garmin_files TO ${reader}`);
    const readerUrl = new URL(dbUrl);
    readerUrl.username = reader;
    readerUrl.password = readerPassword;
    const bundle = join(workspace, "inventory.mjs"), keyFile = join(workspace, "key"), reviewFile = join(workspace, "private", "review.json");
    mkdirSync(join(workspace, "private"), {mode: 0o700});
    symlinkSync(join(root, "node_modules"), join(workspace, "node_modules"));
    writeFileSync(keyFile, randomBytes(32), {mode: 0o600});
    writeFileSync(bundle, execFileSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/build-integration-v2-inventory.mjs"], {cwd: root}));
    function run(section, review) {
      return spawnSync(process.execPath, [bundle, section], {encoding: "utf8", timeout: 15000,
        env: {...process.env, AOS_INVENTORY_ATHLETE: owner, OPERATOR_DATABASE_URL: readerUrl.href,
          AOS_INVENTORY_KEY_FILE: keyFile, AOS_INVENTORY_REVIEW_FILE: review ?? ""}});
    }
    const output = run("all", reviewFile);
    assert.equal(output.status, 2, output.stderr);
    const report = JSON.parse(output.stdout);
    assert.equal(report.complete, true, JSON.stringify(report.schema));
    assert.equal(report.schema.discrepancies, 0);
    assert.equal(Object.keys(report.schema.tables.races.columns).length, 20);
    assert.equal(report.surfaces.records.rows, 2);
    assert.equal(report.surfaces.fit_records.rows, 1);
    assert.equal(report.surfaces.races.rows, 1);
    assert.equal(report.surfaces.body.rows, 1);
    assert.equal(report.surfaces.samples.rows, 522);
    assert.equal(report.surfaces.samples.plan, "athlete_index_required");
    assert.equal(report.surfaces.samples.sql_null_by_column.value, 2);
    assert.equal(report.surfaces.fit_files.rows, 2);
    assert.equal(report.surfaces.fit_files.file_rows, 1);
    const findGroup = (surface, dataset, series) => report.groups.find(g => g.surface === surface && g.dataset === dataset && g.series === series);
    const findPath = (group, path) => group.paths.find(row => row.path === path);
    const heart = findGroup("records", "heart");
    assert.deepEqual(findPath(heart, "heartRateValues.[].[1]").types, {number: 1, null: 1, string: 1, boolean: 0, array: 0, object: 0});
    assert.equal(findPath(findGroup("body", "body"), "weight").types.number, 1);
    assert.equal(findPath(findGroup("samples", "fit", "recordMesgs"), "recordMesgs.[].heartRate").types.number, 1);
    assert.equal(findGroup("archives", "fit").sql_null, 1);
    assert.equal(findPath(findGroup("archives", "health"), "$").types.null, 1);
    assert.ok(report.groups.some(g => g.dataset_id));
    for (const secret of [marker, owner, other, hash, secondHash, "constructor", "other_athlete_field", "deadbeef"]) {
      assert.ok(!output.stdout.includes(secret), "unexpected raw content");
    }
    const fit=findGroup("fit_records","fit");
    assert.equal(findPath(fit,"recordMesgs.[].100").classification,"unverified");
    assert.equal(findPath(fit,"recordMesgs.[].101").classification,"unverified");
    assert.equal(findPath(fit,"timeInZoneMesgs.[].timeInHrZone.[]").classification,"internal");
    assert.equal(findPath(fit,"timeInZoneMesgs.[].hrZoneHighBoundary.[]").types.null,1);
    assert.equal(findPath(fit,"deviceSettingsMesgs.[].timeOffset.[]").classification,"private");
    assert.equal(report.projection_type_conflicts, 0);
    assert.ok(readFileSync(reviewFile, "utf8").includes(marker));
    assert.ok(!readFileSync(reviewFile, "utf8").includes("other_athlete_field"));
    const repeat = JSON.parse(run("records").stdout);
    assert.deepEqual(repeat.groups, report.groups.filter(g => g.surface === "records"));

    await db.query(`UPDATE garmin_samples SET attributes=to_jsonb(repeat('x', 8193)) WHERE dataset='fit' AND series='233'`);
    await db.query(`ALTER TABLE body_analyses ADD COLUMN "unexpected_private_column" text`);
    await db.query(`UPDATE body_analyses SET "values"='{"weight":"synthetic"}'`);
    const changed = run("all");
    assert.equal(changed.status, 2, changed.stderr);
    const rejected = JSON.parse(changed.stdout);
    assert.equal(rejected.complete, false);
    assert.equal(rejected.schema.discrepancies, 1);
    assert.equal(rejected.projection_type_conflicts, 1);
    assert.equal(rejected.groups.find(g => g.surface === "samples" && g.series === "233").skipped, 1);
    assert.ok(!changed.stdout.includes("unexpected_private_column"));
  } finally {
    await db.end();
    rmSync(workspace, {recursive: true, force: true});
  }
});
