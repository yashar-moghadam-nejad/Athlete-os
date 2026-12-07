// Owner/operator only; no HTTP route. Read normalized payloads inside a local
// read-only transaction and write field paths/types/counts, never payload values.
import pg from "pg";
import {writeFileSync,readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
import {scanShape,shapeSummary} from "../src/features/garmin/provider-shape.mjs";
export async function auditStoredShapes(client,athleteId,{maxRows=5000000,maxMs=300000,maxPaths=100000}={}){
 const combined=new Map(),counts=Object.create(null);let rows=0,truncated=false;const start=performance.now();
 function consume(dataset,data){
  counts[dataset]=(counts[dataset]??0)+1;
  if(data===null){truncated=true;return;}
  const result=scanShape(dataset,data);if(result.truncated)truncated=true;
  for(const f of result.findings){
   const k=JSON.stringify([f.dataset,f.path]),old=combined.get(k);
   if(!old&&combined.size>=maxPaths){truncated=true;continue;}
   if(old){old.types=[...new Set([...old.types,...f.types])].sort();old.statuses=[...new Set([...old.statuses,...f.statuses])].sort();old.occurrences+=f.occurrences;}
   else combined.set(k,f);
  }
 }
 const budget=()=>rows<maxRows&&performance.now()-start<maxMs;
 await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
 try{
  await client.query("SET LOCAL statement_timeout = '10s'; SET LOCAL idle_in_transaction_session_timeout = '30s'");
  let cursor=["",""];
  for(;;){
   if(!budget()){truncated=true;break;}
   const result=await client.query(`SELECT dataset,"sourceKey",CASE WHEN octet_length(data::text)<=4194304 THEN data ELSE NULL END AS data FROM garmin_records WHERE "athleteId"=$1::uuid AND dataset<>'fit' AND (dataset,"sourceKey")>($2,$3) ORDER BY dataset,"sourceKey" LIMIT $4`,[athleteId,...cursor,Math.min(4,maxRows-rows)]);
   if(!result.rows.length)break;
   for(const r of result.rows){rows++;consume(r.dataset,r.data);cursor=[r.dataset,r.sourceKey];}
  }
  let bodyCursor="00000000-0000-0000-0000-000000000000";
  for(;;){
   if(!budget()){truncated=true;break;}
   const result=await client.query(`SELECT id,CASE WHEN octet_length(values::text)<=1048576 THEN values ELSE NULL END AS data FROM body_analyses WHERE athlete_id=$1::uuid AND id>$2::uuid ORDER BY id LIMIT $3`,[athleteId,bodyCursor,Math.min(16,maxRows-rows)]);
   if(!result.rows.length)break;
   for(const r of result.rows){rows++;consume("body",r.data);bodyCursor=r.id;}
  }
  // Inspect decoded FIT collection headers separately, never retrieve entire FIT JSON.
  let fitCursor="";
  for(;;){
   if(!budget()){truncated=true;break;}
   const result=await client.query(`SELECT "sourceKey",CASE WHEN jsonb_typeof(data)='object' THEN
      (SELECT COALESCE(jsonb_object_agg(k,CASE jsonb_typeof(v) WHEN 'array' THEN '[]'::jsonb WHEN 'object' THEN '{}'::jsonb WHEN 'null' THEN 'null'::jsonb WHEN 'string' THEN '""'::jsonb WHEN 'number' THEN '0'::jsonb ELSE 'false'::jsonb END),'{}'::jsonb)
        FROM jsonb_each(data) AS x(k,v)) ELSE NULL END AS data
    FROM garmin_records WHERE "athleteId"=$1::uuid AND dataset='fit' AND "sourceKey">$2 ORDER BY "sourceKey" LIMIT $3`,[athleteId,fitCursor,Math.min(16,maxRows-rows)]);
   if(!result.rows.length)break;
   for(const r of result.rows){rows++;consume("fit",r.data);fitCursor=r.sourceKey;}
  }
  let sampleCursor=["","","",-1];
  for(;;){
   if(!budget()){truncated=true;break;}
   const result=await client.query(`SELECT dataset,"sourceKey",series,ordinal,CASE WHEN octet_length(attributes::text)<=65536 THEN attributes ELSE NULL END AS data FROM garmin_samples
    WHERE "athleteId"=$1::uuid AND (dataset,"sourceKey",series,ordinal)>($2,$3,$4,$5)
    ORDER BY dataset,"sourceKey",series,ordinal LIMIT $6`,[athleteId,...sampleCursor,Math.min(256,maxRows-rows)]);
   if(!result.rows.length)break;
   for(const r of result.rows){
    rows++;
    if(r.data===null)truncated=true;
    else if(r.dataset==="fit")consume("fit",{[r.series]:[r.data]});
    else{
     const expected={heart:["heartRate","heartRateValues"],hrv:["hrv","hrvReadings"],sleep:["nap","dailyNapDTOS"],detail:["split","splitSummaries"]}[r.dataset];
     if(expected&&expected[0]===r.series)consume(r.dataset,{[expected[1]]:[r.data]});
     else{truncated=true;consume(r.dataset,{unreviewedSampleSeries:{[r.series]:r.data}});}
    }
    sampleCursor=[r.dataset,r.sourceKey,r.series,r.ordinal];
   }
  }
  const findings=[...combined.values()].sort((a,b)=>JSON.stringify([a.dataset,a.path]).localeCompare(JSON.stringify([b.dataset,b.path])));
  const summary=shapeSummary({findings,truncated});
  const contract=readFileSync(new URL("../src/features/garmin/provider-shape-contract.mjs",import.meta.url));
  const contract_git_blob=createHash("sha1").update("blob "+contract.length+"\0").update(contract).digest("hex");
  return {version:1,audited_at:new Date().toISOString(),contract_git_blob,complete:!truncated,review_required:truncated||summary.unreviewed_paths>0||summary.type_drift_paths>0,rows_scanned:rows,dataset_rows:counts,summary,findings};
 }finally{await client.query("ROLLBACK");}
}
async function main(){
 if(process.getuid?.()!==0||process.argv.length!==3||process.argv[2]!=="--confirm-local-audit"){console.error("Root operator only; explicit local audit confirmation required.");process.exitCode=1;return;}
 const client=new pg.Client({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:5000});
 try{
  await client.connect();
  const result=await client.query("SELECT a.id FROM athlete_profiles a JOIN users u ON a.user_id=u.id WHERE u.role='ATHLETE' AND u.is_active LIMIT 2");
  if(result.rows.length!==1)throw Error("single athlete required");
  const report=await auditStoredShapes(client,result.rows[0].id);
  const output="/tmp/athlete-v6-provider-shape-"+Date.now()+".json";
  const serialized=JSON.stringify(report,null,2)+"\n";
  writeFileSync(output,serialized,{flag:"wx",mode:0o600});
  console.log(JSON.stringify({event:"local_provider_shape_audit",output,report_sha256:createHash("sha256").update(serialized).digest("hex"),contract_git_blob:report.contract_git_blob,audited_at:report.audited_at,complete:report.complete,review_required:report.review_required,rows_scanned:report.rows_scanned,...report.summary}));
  if(report.review_required)process.exitCode=2;
 }catch{console.error("Local provider shape audit failed; no payload or credentials logged.");process.exitCode=1;}
 finally{await client.end();}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await main();
