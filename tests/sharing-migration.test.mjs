import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import pg from 'pg';
test('Sharing migration upgrades an existing assignment with denied defaults and preserves its data',async()=>{
 assert.equal(new URL(process.env.DATABASE_URL??'').pathname,'/athlete_os_test');
 const client=new pg.Client({connectionString:process.env.DATABASE_URL});await client.connect();
 try{
  await client.query('BEGIN');
  // Temporary relation shadows the real table; transaction rollback leaves test data intact.
  await client.query('CREATE TEMP TABLE coach_assignments (id text, granted_at timestamptz, revoked_at timestamptz)');
  await client.query("INSERT INTO coach_assignments VALUES ('existing-assignment','2026-01-01T00:00:00Z',NULL)");
  await client.query(await readFile(new URL('../prisma/migrations/202612050001_coach_analytics_sharing/migration.sql',import.meta.url),'utf8'));
  const {rows:[row]}=await client.query('SELECT * FROM coach_assignments');
  assert.equal(row.id,'existing-assignment');assert.equal(row.granted_at.toISOString(),'2026-01-01T00:00:00.000Z');assert.equal(row.revoked_at,null);
  assert.equal(row.share_activities,false);assert.equal(row.share_recovery,false);assert.equal(row.share_health,false);assert.equal(row.sharing_version,0);
 }finally{await client.query('ROLLBACK');await client.end();}
});
