import test from "node:test";
import assert from "node:assert/strict";
import {randomUUID,randomBytes} from "node:crypto";
import {readdir,readFile} from "node:fs/promises";
import pg from "pg";
test("additive migration preserves existing records and denies live Garmin without consent",async()=>{
 assert.equal(new URL(process.env.DATABASE_URL).pathname,"/athlete_os_test");
 const db=new pg.Client({connectionString:process.env.DATABASE_URL});await db.connect();
 const schema="integration_upgrade_"+randomBytes(6).toString("hex");
 const migrations=new URL("../prisma/migrations/",import.meta.url);
 try{
  await db.query("CREATE SCHEMA "+schema+"; SET search_path TO "+schema);
  for(const name of (await readdir(migrations)).filter(n=>/^\d/.test(n)&&n<"202612070001").sort()){
   await db.query(await readFile(new URL(name+"/migration.sql",migrations),"utf8"));
  }
  const u=randomUUID(),a=randomUUID(),id=randomUUID();
  await db.query("INSERT INTO users (id,email,display_name,password_hash,role,updated_at) VALUES ($1,'demo@example.invalid','Fixture','fixture','ATHLETE',now())",[u]);
  await db.query("INSERT INTO athlete_profiles (id,user_id,updated_at) VALUES ($1,$2,now())",[a,u]);
  await db.query("INSERT INTO body_analyses(id,athlete_id,test_date,device,values,created_by,updated_by,updated_at) VALUES ($1,$2,'2026-12-01','fixture','{\"weight\":80}',$3,$3,now())",[id,a,u]);
  await db.query(await readFile(new URL("202612070001_integration_api/migration.sql",migrations),"utf8"));
  assert.equal((await db.query("SELECT values FROM body_analyses WHERE id=$1",[id])).rows[0].values.weight,80);
  assert.equal((await db.query("SELECT count(*)::int AS n FROM integration_credentials")).rows[0].n,0);
  const c=randomUUID(),h=randomBytes(32).toString("hex");
  await db.query("INSERT INTO integration_credentials(id,athlete_id,name,token_hash,mode,expires_at) VALUES($1,$2,'fixture',$3,'live',now()+interval '1 day')",[c,a,h]);
  assert.deepEqual((await db.query("SELECT scopes FROM integration_credentials WHERE id=$1",[c])).rows[0].scopes,[]);
  await assert.rejects(db.query("UPDATE integration_credentials SET scopes=ARRAY['activities'] WHERE id=$1",[c]),{code:"23514"});
  await assert.rejects(db.query("UPDATE integration_credentials SET scopes=ARRAY['users'] WHERE id=$1",[c]),{code:"23514"});
  await db.query("UPDATE integration_credentials SET scopes=ARRAY['activities'],garmin_confirmed_at=now() WHERE id=$1",[c]);
  await db.query(await readFile(new URL("202612070002_integration_v2_scopes/migration.sql",migrations),"utf8"));
  assert.deepEqual((await db.query("SELECT scopes FROM integration_credentials WHERE id=$1",[c])).rows[0].scopes,["activities"]);
  assert.equal((await db.query("SELECT count(*)::int AS n FROM integration_credentials")).rows[0].n,1);
  assert.equal((await db.query("SELECT values FROM body_analyses WHERE id=$1",[id])).rows[0].values.weight,80);
  await assert.rejects(db.query("UPDATE integration_credentials SET scopes=ARRAY['v2:fit_spo2:read'] WHERE id=$1",[c]),{code:"23514"});
  await assert.rejects(db.query("UPDATE integration_credentials SET scopes=ARRAY['activities','v2:body_composition:read'] WHERE id=$1",[c]),{code:"23514"});
  const v2=randomUUID();
  await db.query("INSERT INTO integration_credentials(id,athlete_id,name,token_hash,mode,scopes,expires_at) VALUES($1,$2,'v2 fixture',$3,'synthetic',ARRAY['v2:fit_spo2:read'],now()+interval '1 day')",[v2,a,randomBytes(32).toString("hex")]);
  assert.deepEqual((await db.query("SELECT scopes FROM integration_credentials WHERE id=$1",[v2])).rows[0].scopes,["v2:fit_spo2:read"]);
  await db.query("SET search_path TO public");
  const roles=await db.query("SELECT rolname FROM pg_roles WHERE rolname IN ('athlete_test_web','athlete_test_worker')");
  if(roles.rows.length===2){
   const p=await db.query("SELECT has_table_privilege('athlete_test_web','integration_credentials','SELECT') AS web_read,has_table_privilege('athlete_test_worker','integration_credentials','SELECT') AS worker_read,has_table_privilege('athlete_test_worker','integration_access_events','INSERT') AS worker_write");
   assert.deepEqual(p.rows[0],{web_read:true,worker_read:false,worker_write:false});
  }
 }finally{await db.query("DROP SCHEMA IF EXISTS "+schema+" CASCADE");await db.end();}
});
