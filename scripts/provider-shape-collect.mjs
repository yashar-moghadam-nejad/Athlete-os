// Standalone V5-compatible root collector; no deployment, migration or V6 token.
import pg from "pg";
import {writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
const datasets=new Set(["activity","detail","health","heart","sleep","hrv","fitness","catalog","fit","body"]);
const type=v=>v===null?"null":Array.isArray(v)?"array":typeof v;
function collectShape(dataset,data){
 const found=new Map();let visited=0,truncated=false;
 if(!datasets.has(dataset)||data===null||typeof data!=="object"||Array.isArray(data))return {findings:[],truncated:true};
 function visit(v,path){
  if(truncated)return;
  if(++visited>300000||path.length>64){truncated=true;return;}
  const t=type(v);
  if(path.length){
   const key=JSON.stringify(path);let item=found.get(key);
   if(!item){if(found.size>=10000){truncated=true;return;}item={dataset,path:[...path],types:[],occurrences:0};found.set(key,item);}
   if(!item.types.includes(t))item.types.push(t);
   item.occurrences++;
  }
  if(t==="array"){for(const x of v){visit(x,[...path,null]);if(truncated)break;}}
  else if(t==="object"){for(const k of Object.keys(v)){if(k.length>160){truncated=true;break;}visit(v[k],[...path,k]);if(truncated)break;}}
 }
 visit(data,[]);
 return {findings:[...found.values()].map(f=>({...f,types:f.types.sort()})),truncated};
}
export async function collectStoredShapes(client,athleteId,{maxRows=5000000,maxMs=300000,maxPaths=100000}={}){
 if(!Number.isSafeInteger(maxRows)||maxRows<1||maxRows>5000000||!Number.isSafeInteger(maxMs)||maxMs<1||maxMs>300000||!Number.isSafeInteger(maxPaths)||maxPaths<1||maxPaths>100000)throw Error("Invalid audit budget");
 const combined=new Map(),counts=Object.create(null);let rows=0,truncated=false,fit_sample_coverage_mismatches=0;const start=performance.now();
 function consume(dataset,data){
  counts[dataset]=(counts[dataset]??0)+1;
  if(data===null){truncated=true;return;}
  const result=collectShape(dataset,data);if(result.truncated)truncated=true;
  for(const f of result.findings){
   const k=JSON.stringify([f.dataset,f.path]),old=combined.get(k);
   if(!old&&combined.size>=maxPaths){truncated=true;continue;}
   if(old){old.types=[...new Set([...old.types,...f.types])].sort();old.occurrences+=f.occurrences;}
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
   for(const r of result.rows){rows++;consume(r.dataset==="sleep_metadata"?"sleep":r.dataset,r.data);cursor=[r.dataset,r.sourceKey];}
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
      (SELECT COALESCE(jsonb_object_agg(k,jsonb_build_object('kind',jsonb_typeof(v),'length',CASE WHEN jsonb_typeof(v)='array' THEN jsonb_array_length(v) ELSE NULL END)),'{}'::jsonb)
        FROM jsonb_each(data) AS x(k,v)) ELSE NULL END AS data
    FROM garmin_records WHERE "athleteId"=$1::uuid AND dataset='fit' AND "sourceKey">$2 ORDER BY "sourceKey" LIMIT $3`,[athleteId,fitCursor,Math.min(16,maxRows-rows)]);
   if(!result.rows.length)break;
   const counts=await client.query(`SELECT "sourceKey",series,count(*)::int AS n FROM garmin_samples WHERE "athleteId"=$1::uuid AND dataset='fit' AND "sourceKey"=ANY($2::text[]) GROUP BY "sourceKey",series`,[athleteId,result.rows.map(r=>r.sourceKey)]);
   const byKey=new Map(counts.rows.map(r=>[JSON.stringify([r.sourceKey,r.series]),r.n]));
   for(const r of result.rows){
    rows++;fitCursor=r.sourceKey;
    if(r.data===null){truncated=true;continue;}
    const header=Object.create(null);
    for(const [series,info] of Object.entries(r.data)){
     header[series]=info.kind==="array"?[]:info.kind==="object"?{}:info.kind==="string"?"":info.kind==="number"?0:info.kind==="boolean"?false:null;
     const key=JSON.stringify([r.sourceKey,series]);
     if(info.kind!=="array"||info.length!==(byKey.get(key)??0))fit_sample_coverage_mismatches++;
     byKey.delete(key);
    }
    consume("fit",header);
   }
   fit_sample_coverage_mismatches+=byKey.size;
  }
  // Independently inspect every decoded message, not just its duplicated sample.
  if(budget()){
   await client.query("SELECT set_config('athlete_os.audit_athlete',$1,true)",[athleteId]);
   await client.query(`DECLARE athlete_fit_shape NO SCROLL CURSOR FOR
    SELECT e.series,jsonb_typeof(e.payload) AS kind,
     CASE WHEN octet_length(m.value::text)<=65536 THEN m.value ELSE NULL END AS data
    FROM garmin_records r
    CROSS JOIN LATERAL jsonb_each(CASE WHEN jsonb_typeof(r.data)='object' THEN r.data ELSE '{}'::jsonb END) e(series,payload)
    CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(e.payload)='array' THEN e.payload ELSE jsonb_build_array(e.payload) END) m(value)
    WHERE r."athleteId"=current_setting('athlete_os.audit_athlete')::uuid AND r.dataset='fit'`);
   for(;;){
    if(!budget()){truncated=true;break;}
    const result=await client.query("FETCH FORWARD "+Math.min(256,maxRows-rows)+" FROM athlete_fit_shape");
    if(!result.rows.length)break;
    for(const r of result.rows){rows++;if(r.data===null)truncated=true;else consume("fit",{[r.series]:r.kind==="array"?[r.data]:r.data});}
   }
   await client.query("CLOSE athlete_fit_shape");
  }else truncated=true;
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
  return {version:1,audited_at:new Date().toISOString(),complete:!truncated,rows_scanned:rows,dataset_rows:counts,fit_sample_coverage_mismatches,findings};
 }finally{await client.query("ROLLBACK");}
}
async function main(){
 if(process.getuid?.()!==0||process.argv.length!==3||process.argv[2]!=="--confirm-local-audit"){console.error("Root operator only; explicit local audit confirmation required.");process.exitCode=1;return;}
 const scoped=process.env.WEB_DATABASE_URL||process.env.WORKER_DATABASE_URL;
 const connectionString=process.env.OPERATOR_DATABASE_URL||(!scoped?process.env.DATABASE_URL:undefined);
 if(!connectionString){console.error("Supply authorized OPERATOR_DATABASE_URL in trusted terminal.");process.exitCode=1;return;}
 const client=new pg.Client({connectionString,connectionTimeoutMillis:5000});
 try{
  await client.connect();
  const result=await client.query("SELECT a.id FROM athlete_profiles a JOIN users u ON a.user_id=u.id WHERE u.role='ATHLETE' AND u.is_active LIMIT 2");
  if(result.rows.length!==1)throw Error("single athlete required");
  const report=await collectStoredShapes(client,result.rows[0].id);
  const output="/tmp/athlete-v6-provider-shape-collection-"+Date.now()+".json",serialized=JSON.stringify(report,null,2)+"\n";
  writeFileSync(output,serialized,{flag:"wx",mode:0o600});
  console.log(JSON.stringify({event:"provider_shape_collection",output,report_sha256:createHash("sha256").update(serialized).digest("hex"),complete:report.complete,rows_scanned:report.rows_scanned,paths:report.findings.length,fit_sample_coverage_mismatches:report.fit_sample_coverage_mismatches}));
  if(!report.complete||report.fit_sample_coverage_mismatches)process.exitCode=2;
 }catch{console.error("Local shape collection failed; no data or credentials logged.");process.exitCode=1;}
 finally{await client.end();}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await main();
