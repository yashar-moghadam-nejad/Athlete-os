import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import pg from "pg";

test("security migrations preserve historical rows, existing grants and original data", async () => {
  assert.equal(new URL(process.env.DATABASE_URL).pathname, "/athlete_os_test");
  const connection = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await connection.connect();
  const schema = "security_upgrade_" + randomBytes(6).toString("hex");
  const migrations = new URL("../prisma/migrations/", import.meta.url);
  const versions = (await readdir(migrations)).filter(name => /^\d/.test(name)).sort();
  const apply = async version => connection.query(await readFile(new URL(version + "/migration.sql", migrations), "utf8"));
  try {
    await connection.query(`CREATE SCHEMA ${schema}; SET search_path TO ${schema}`);
    for (const version of versions.filter(name => name < "202612060001")) await apply(version);
    const athlete = randomUUID(), profile = randomUUID(), viewer = randomUUID(), race = randomUUID(), analysis = randomUUID();
    const fit = Buffer.from("synthetic original fit"), hash = "a".repeat(64);
    await connection.query(`INSERT INTO users (id,email,display_name,password_hash,role,updated_at,session_version)
      VALUES ($1,'athlete@example.invalid','Fixture','fixture','ATHLETE',now(),4),
             ($2,'viewer@example.invalid','Fixture','fixture','VIEWER',now(),1)`, [athlete, viewer]);
    await connection.query("INSERT INTO athlete_profiles (id,user_id,updated_at) VALUES ($1,$2,now())", [profile, athlete]);
    await connection.query("INSERT INTO garmin_connections (\"athleteId\",\"providerId\") VALUES ($1,'42')", [profile]);
    await connection.query(`INSERT INTO garmin_jobs ("athleteId",dataset,subject,cursor,"leaseUntil",fence)
      VALUES ($1,'health','history','{"day":"2025-01-01"}',now(),6)`, [profile]);
    await connection.query(`INSERT INTO garmin_records ("athleteId",dataset,"sourceKey",date,"observedAt","sourceHash",data)
      VALUES ($1,'activity','7','2025-01-01',now(),$2,'{"calories":0}')`, [profile, hash]);
    await connection.query("INSERT INTO garmin_files (hash,bytes,length) VALUES ($1,$2,$3)", [hash, fit, fit.length]);
    await connection.query(`INSERT INTO garmin_file_links ("athleteId","activityId",hash,"parserVersion",status)
      VALUES ($1,'7',$2,'fixture','decoded')`, [profile, hash]);
    await connection.query(`INSERT INTO garmin_samples ("athleteId",dataset,"sourceKey",series,ordinal,attributes,value)
      VALUES ($1,'activity','7','fixture',0,'{}',0)`, [profile]);
    await connection.query(`INSERT INTO viewer_assignments (viewer_user_id,athlete_id,share_activities) VALUES ($1,$2,true)`, [viewer, profile]);
    await connection.query(`INSERT INTO races (id,athlete_id,name,race_type,race_date,created_by,updated_by,updated_at)
      VALUES ($1,$2,'Fixture race','RUNNING','2026-01-01',$3,$3,now())`, [race, profile, athlete]);
    await connection.query(`INSERT INTO body_analyses (id,athlete_id,test_date,device,values,created_by,updated_by,updated_at)
      VALUES ($1,$2,'2026-01-01','Fixture','{}',$3,$3,now())`, [analysis, profile, athlete]);
    const tables = ["users", "athlete_profiles", "viewer_assignments", "races", "body_analyses",
      "garmin_connections", "garmin_jobs", "garmin_records", "garmin_files", "garmin_file_links", "garmin_samples"];
    const snapshot = async () => {
      const rows = [];
      for (const table of tables) rows.push((await connection.query(`SELECT row_to_json(t)::text AS row FROM ${table} t ORDER BY 1`)).rows);
      return rows;
    };
    const before = await snapshot();
    for (const version of versions.filter(name => name >= "202612060001")) await apply(version);
    assert.deepEqual(await snapshot(), before);
    await connection.query("UPDATE users SET is_active=false WHERE id=$1", [athlete]);
    await connection.query("UPDATE users SET is_active=true WHERE id=$1", [athlete]);
    const user = (await connection.query("SELECT session_version FROM users WHERE id=$1", [athlete])).rows[0];
    assert.equal(user.session_version, 6);
  } finally {
    await connection.query("ROLLBACK");
    await connection.query(`DROP SCHEMA ${schema} CASCADE`);
    await connection.end();
  }
});
