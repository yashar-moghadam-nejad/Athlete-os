bash <<'AOS_ARCHIVE_141_END'
set -eu
[ "$(id -u)" = 0 ] || { echo 'Root required'; exit 1; }
umask 077
tmp=$(mktemp /tmp/aos-audit.XXXXXXXX.mjs)
trap 'rm -f -- "$tmp"' EXIT
cat > "$tmp" <<'AOS_ARCHIVE_141_JS'
// Local count-only coverage assessment. Never replays archives into the database.
// V5 portable variant: pinned runtime paths confirmed by owner; no dependency install.
import pg from "/app/operator/node_modules/pg/lib/index.js";
import {pathToFileURL} from "node:url";
import assert from "node:assert/strict";
import {normalize,date,asObject} from "/app/operator/src/features/garmin/adapters.mjs";
// Mirrors the V6 metadata-only classification; returns only expected identity.
// No data is persisted and the deployed V5 adapter is never modified.
function normalizeSleepMetadata(cursor,input){
 if(normalize("sleep","",cursor,input).length)return [];
 const value=asObject(input);
 if(!["sleepNeed","nextSleepNeed","sleepAlignment"].some(k=>Object.keys(asObject(value[k])).length))return [];
 if(!date(cursor.day))throw Error("invalid_shape");
 return [{sourceKey:cursor.day}];
}
function selfTest(){
 const day="2024-02-29";
 assert.deepEqual(expectedRecords("sleep",day,{sleepNeed:{fixture:1}}),{status:"metadata_only",rows:[{dataset:"sleep_metadata",sourceKey:day}]});
 assert.deepEqual(expectedRecords("sleep",day,{id:12,calendarDate:day,sleepTimeSeconds:0}),{status:"expected_records",rows:[{dataset:"sleep",sourceKey:"12"}]});
 assert.equal(expectedRecords("sleep",day,{id:null,calendarDate:null,sleepTimeSeconds:null}).status,"no_normalized_record");
 assert.equal(expectedRecords("sleep",day,{sleepNeed:{}}).status,"no_normalized_record");
 assert.equal(expectedRecords("sleep","invalid",{sleepNeed:{fixture:1}}).status,"normalization_failed");
 assert.equal(expectedRecords("hrv",day,null).status,"null_payload");
 assert.equal(expectedRecords("activity","fixture",{invalid:true}).status,"normalization_failed");
 assert.equal(expectedRecords("unknown",day,{}).status,"unknown_dataset");
 console.log(JSON.stringify({self_test:"passed",cases:8,mode:"V5 archive coverage"}));
}
const jsonDatasets=new Set(["activity","detail","health","heart","sleep","hrv","fitness","catalog"]);
export function expectedRecords(dataset,sourceKey,payload){
 if(!jsonDatasets.has(dataset))return {status:"unknown_dataset",rows:[]};
 if(payload===null)return {status:"null_payload",rows:[]};
 try{
  const cursor={day:date(sourceKey)?sourceKey:undefined};
  const rows=normalize(dataset,sourceKey,cursor,payload);
  if(dataset==="sleep"&&!rows.length){
   const metadata=normalizeSleepMetadata(cursor,payload);
   if(metadata.length)return {status:"metadata_only",rows:metadata.map(r=>({dataset:"sleep_metadata",sourceKey:r.sourceKey}))};
  }
  return {status:rows.length?"expected_records":"no_normalized_record",rows:rows.map(r=>({dataset,sourceKey:r.sourceKey}))};
 }catch{return {status:"normalization_failed",rows:[]}}
}
const add=(obj,k,n=1)=>{obj[k]=(obj[k]??0)+n};
export async function collectArchiveCoverage(client,athleteId,{maxRows=50000,maxMs=180000}={}){
 if(!Number.isSafeInteger(maxRows)||maxRows<1||maxRows>50000||!Number.isSafeInteger(maxMs)||maxMs<1||maxMs>180000)throw Error("audit budget");
 const started=performance.now(),counts={},fitSubjects=new Set();let scanned=0,complete=true,cursor=["","",""];
 const budget=()=>scanned<maxRows&&performance.now()-started<maxMs;
 await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
 try{
  await client.query("SET LOCAL statement_timeout = '10s'; SET LOCAL lock_timeout = '2s'; SET LOCAL idle_in_transaction_session_timeout = '30s'");
  for(;;){
   if(!budget()){complete=false;break}
   const batch=await client.query('SELECT dataset,"sourceKey",hash,octet_length(bytes)=0 AS empty_bytes,CASE WHEN dataset<>$2 AND octet_length(payload::text)<=4194304 THEN payload END AS payload,CASE WHEN dataset<>$2 AND octet_length(payload::text)>4194304 THEN true ELSE false END AS oversized FROM garmin_archives WHERE "athleteId"=$1::uuid AND (dataset,"sourceKey",hash)>($3,$4,$5::char(64)) ORDER BY dataset,"sourceKey",hash LIMIT $6',[athleteId,"fit",...cursor,Math.min(4,maxRows-scanned)]);
   if(!batch.rows.length)break;
   for(const a of batch.rows){
    scanned++;cursor=[a.dataset,a.sourceKey,a.hash];const d=counts[jsonDatasets.has(a.dataset)||a.dataset==="fit"?a.dataset:"unknown"]??=(Object.create(null));add(d,"archive_revisions");
    if(a.dataset==="fit"){fitSubjects.add(a.sourceKey);continue}
    if(a.oversized){complete=false;add(d,"oversized_payload");continue}
    const expected=expectedRecords(a.dataset,a.sourceKey,a.payload);add(d,expected.status);
    if(expected.status==="null_payload"){add(d,a.empty_bytes?"empty_bytes":"nonempty_null_or_unparsed");continue}
    if(expected.rows.length>1024){complete=false;add(d,"record_budget_exceeded");continue}
    if(!expected.rows.length)continue;
    const records=await client.query('SELECT dataset,"sourceKey","sourceHash" FROM garmin_records WHERE "athleteId"=$1::uuid AND (dataset,"sourceKey") IN (SELECT * FROM unnest($2::text[],$3::text[]))',[athleteId,expected.rows.map(r=>r.dataset),expected.rows.map(r=>r.sourceKey)]);
    const found=new Map(records.rows.map(r=>[JSON.stringify([r.dataset,r.sourceKey]),r.sourceHash]));
    for(const row of expected.rows){add(d,"expected_record_occurrences");const hash=found.get(JSON.stringify([row.dataset,row.sourceKey]));if(hash===undefined)add(d,"missing_record_occurrences");else{add(d,"present_record_occurrences");if(hash===a.hash)add(d,"same_archive_hash_occurrences")}}
   }
  }
  const fit={subjects:fitSubjects.size,subjects_checked:0,without_file_link:0,without_decoded_record:0,multiple_decoded_records:0,links:0,failed_links:0,decoded_links_missing_record:0,decoded_links_missing_samples:0};
  for(const subject of fitSubjects){
   if(performance.now()-started>=maxMs){complete=false;break}
   const q=await client.query('SELECT l.status, r."sourceKey" IS NOT NULL AS has_record,EXISTS(SELECT 1 FROM garmin_samples s WHERE s."athleteId"=l."athleteId" AND s.dataset=$3 AND s."sourceKey"=l."activityId"||\':\'||l.hash) AS has_samples FROM garmin_file_links l LEFT JOIN garmin_records r ON r."athleteId"=l."athleteId" AND r.dataset=$3 AND r."sourceKey"=l."activityId"||\':\'||l.hash WHERE l."athleteId"=$1::uuid AND l."activityId"=$2 LIMIT 1025',[athleteId,subject,"fit"]);
   if(q.rows.length>1024){complete=false;break}
   fit.subjects_checked++;fit.links+=q.rows.length;
   if(!q.rows.length)fit.without_file_link++;
   let decoded=0;
   for(const l of q.rows){if(l.status!=="decoded"){fit.failed_links++;continue}if(!l.has_record){fit.decoded_links_missing_record++;continue}decoded++;if(!l.has_samples)fit.decoded_links_missing_samples++}
   if(!decoded)fit.without_decoded_record++;if(decoded>1)fit.multiple_decoded_records++;
  }
  return {event:"archive_coverage",complete,archive_revisions_scanned:scanned,datasets:counts,fit,scope:"archive revisions and record existence; FIT grouped by activity, not by archive hash; no bytes read into JS, no raw output",limitations:["Null payload with nonempty bytes may be literal JSON null or parse failure.","No-normalized-record includes valid empty data and unsupported shapes; not proof of completeness.","Present record may be merged or superseded; sourceHash equality is not field-level completeness.","FIT link/sample presence is not full ordinal/content coverage; run separate shape/sample audit.","No archive replay or provider access."]};
 }finally{await client.query("ROLLBACK")}
}
async function main(){
 if(process.argv.length===3&&process.argv[2]==="--self-test"){selfTest();return}
 if(process.getuid?.()!==0||process.argv.length!==3||process.argv[2]!=="--confirm-local-audit"){console.error("Root operator and explicit confirmation required.");process.exitCode=1;return}
 const scoped=process.env.WEB_DATABASE_URL||process.env.WORKER_DATABASE_URL;
 const connectionString=process.env.OPERATOR_DATABASE_URL||(!scoped?process.env.DATABASE_URL:undefined);
 if(!connectionString){console.error("Authorized operator database connection required.");process.exitCode=1;return}
 const client=new pg.Client({connectionString,connectionTimeoutMillis:5000});
 try{
  await client.connect();
  const result=await client.query("SELECT a.id FROM athlete_profiles a JOIN users u ON a.user_id=u.id WHERE u.role='ATHLETE' AND u.is_active LIMIT 2");
  if(result.rows.length!==1)throw Error("single athlete required");
  const report=await collectArchiveCoverage(client,result.rows[0].id);
  console.log(JSON.stringify(report));
  if(!report.complete)process.exitCode=2;
 }catch{console.error("Local archive coverage audit failed; no data or credentials logged.");process.exitCode=1;}
 finally{await client.end();}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await main();
AOS_ARCHIVE_141_JS
node -e 'const f=require("fs").readFileSync(process.argv[1]);const h=require("crypto").createHash("sha1").update("blob "+f.length+"\0").update(f).digest("hex");if(h!== "9dd258d49f5e5f7b5c458670b7fbe2c46110f726"){console.error("File integrity check failed");process.exit(1)}' "$tmp"
node --check "$tmp"
node "$tmp" --self-test
mv -fT -- "$tmp" /tmp/provider-archive-coverage.mjs
printf '%s\n' 'AOS_INSTALL_OK'
AOS_ARCHIVE_141_END
