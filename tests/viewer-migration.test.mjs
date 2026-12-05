import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import pg from "pg";

test("V3 migration preserves populated identities and relationships and rejects ambiguous identifiers", async () => {
  assert.equal(new URL(process.env.DATABASE_URL).pathname, "/athlete_os_test");
  const connection = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await connection.connect();
  const schema = "v3_upgrade_" + randomBytes(6).toString("hex");
  const migration = await readFile(new URL("../prisma/migrations/202612050002_usernames_and_viewers/migration.sql", import.meta.url), "utf8");
  const athlete = randomUUID(), coach = randomUUID(), profile = randomUUID(), viewer = randomUUID();
  try {
    await connection.query(`CREATE SCHEMA ${schema}; SET search_path TO ${schema}`);
    await connection.query(`
      CREATE TYPE "Role" AS ENUM ('ATHLETE','COACH');
      CREATE TABLE users (id uuid PRIMARY KEY, email varchar(254) UNIQUE NOT NULL, password_hash text NOT NULL,
        role "Role" NOT NULL, session_version integer NOT NULL);
      CREATE TABLE athlete_profiles (id uuid PRIMARY KEY, user_id uuid REFERENCES users);
      CREATE TABLE coach_assignments (athlete_id uuid REFERENCES athlete_profiles, coach_user_id uuid REFERENCES users)`);
    await connection.query("INSERT INTO users VALUES ($1,'Test@example.invalid','athlete-hash','ATHLETE',7), ($2,'test@example.invalid','coach-hash','COACH',4)", [athlete, coach]);
    await connection.query("INSERT INTO athlete_profiles VALUES ($1,$2)", [profile, athlete]);
    await connection.query("INSERT INTO coach_assignments VALUES ($1,$2)", [profile, coach]);
    await assert.rejects(connection.query(migration), { code: "23505" });
    await connection.query("ROLLBACK");
    await connection.query("UPDATE users SET email='coach@example.invalid' WHERE id=$1", [coach]);
    await connection.query(migration);

    const { rows } = await connection.query("SELECT * FROM users ORDER BY role");
    assert.deepEqual(rows.map(row => [row.id, row.email, row.password_hash, row.session_version, row.username]), [
      [athlete, "Test@example.invalid", "athlete-hash", 7, "user-" + athlete],
      [coach, "coach@example.invalid", "coach-hash", 4, "user-" + coach],
    ]);
    assert.deepEqual((await connection.query("SELECT * FROM coach_assignments")).rows, [{ athlete_id: profile, coach_user_id: coach }]);
    await assert.rejects(connection.query("UPDATE users SET email='TEST@example.invalid' WHERE id=$1", [coach]), { code: "23505" });
    await assert.rejects(connection.query("UPDATE users SET username=$1 WHERE id=$2", ["user-" + athlete, coach]), { code: "23505" });
    await assert.rejects(connection.query("UPDATE users SET username='MixedCase' WHERE id=$1", [coach]), { code: "23514" });
    await assert.rejects(connection.query("UPDATE users SET username='looks@like.email' WHERE id=$1", [coach]), { code: "23514" });
    await connection.query("INSERT INTO users (id,email,password_hash,role,session_version) VALUES ($1,'viewer@example.invalid','viewer-hash','VIEWER',0)", [viewer]);
    const grant = (await connection.query("INSERT INTO viewer_assignments (viewer_user_id,athlete_id) VALUES ($1,$2) RETURNING *", [viewer, profile])).rows[0];
    assert.deepEqual(Object.entries(grant).filter(([key]) => key.startsWith("share_")).map(([,value]) => value), [false, false, false, false, false]);
  } finally {
    await connection.query("ROLLBACK");
    await connection.query(`DROP SCHEMA ${schema} CASCADE`);
    await connection.end();
  }
});
