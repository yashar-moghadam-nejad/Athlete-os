bash <<'AOS_ARCHIVE_SHAPE_142_END'
set -eu
[ "$(id -u)" = 0 ] || { echo 'Root required'; exit 1; }
umask 077
tmp=$(mktemp /tmp/aos-archive-shape.XXXXXXXX.mjs)
trap 'rm -f -- "$tmp"' EXIT
cat > "$tmp" <<'AOS_ARCHIVE_SHAPE_142_JS'
// Read-only V5 archive JSON shape and sleep recovery eligibility assessment.
// No provider requests, raw payload export, writes to PostgreSQL, or replay.
import {createHash} from "node:crypto";
import {writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import assert from "node:assert/strict";
const DATASETS=new Set(["activity","catalog","detail","fitness","health","heart","hrv","sleep"]);
const META=["sleepNeed","nextSleepNeed","sleepAlignment"];
const MAX_BYTES=4194304, MAX_NODES=300000, MAX_PATHS=100000;
const kind=v=>v===null?"null":Array.isArray(v)?"array":typeof v;
const inc=(o,k,n=1)=>{o[k]=(o[k]??0)+n;};
const key=p=>JSON.stringify(p);
const obj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
export function shape(value,prefix=[]){
 const paths=new Map();let visited=0,truncated=false;
 function walk(v,p){
  if(truncated)return;
  if(++visited>MAX_NODES||p.length>64){truncated=true;return;}
  if(p.length){
   const k=key(p);
   if(!paths.has(k)&&paths.size>=10000){truncated=true;return;}
   const item=paths.get(k)??{path:p,types:new Set(),occurrences:0};
   item.types.add(kind(v));item.occurrences++;paths.set(k,item);
  }
  if(Array.isArray(v)){for(const x of v){walk(x,[...p,null]);if(truncated)break;}}
  else if(obj(v)){for(const k of Object.keys(v)){if(k.length>160){truncated=true;break;}walk(v[k],[...p,k]);if(truncated)break;}}
 }
 walk(value,prefix);return {paths,truncated};
}
function metadata(adapter,day,payload){
 if(!obj(payload)||!adapter.date(day)||adapter.normalize("sleep","",{day},payload).length)return null;
 const data=Object.fromEntries(META.filter(k=>obj(payload[k])&&Object.keys(payload[k]).length).map(k=>[k,payload[k]]));
 return Object.keys(data).length?{dataset:"sleep_metadata",sourceKey:day,data,prefix:[]}:null;
}
export function normalizedRows(adapter,dataset,sourceKey,payload){
 const cursor={day:adapter.date(sourceKey)?sourceKey:undefined};
 const rows=adapter.normalize(dataset,sourceKey,cursor,payload);
 if(dataset==="sleep"&&!rows.length){const m=metadata(adapter,sourceKey,payload);return m?[m]:[];}
 return rows.map(r=>{
  let prefix=[];
  if(dataset==="activity"||dataset==="catalog")prefix=[null];
  if(dataset==="fitness"){
   const sport=r.sourceKey.split(":")[0];
   if(!["generic","cycling"].includes(sport))throw Error("unknown fitness source");
   prefix=[null,sport];
  }
  return {dataset,sourceKey:r.sourceKey,data:r.data,prefix};
 });
}
export function difference(expected,actual){
 const out={missing:[],missing_type:[],null_only_in_actual:[]};
 for(const [k,e] of expected.paths){
  const a=actual.paths.get(k);
  if(!a){out.missing.push(e);continue;}
  const concrete=[...e.types].filter(t=>t!=="null");
  if(concrete.length&&[...a.types].every(t=>t==="null"))out.null_only_in_actual.push(e);
  if(concrete.some(t=>!a.types.has(t)))out.missing_type.push(e);
 }
 return out;
}
function addShape(target,dataset,scan,state){
 if(scan.truncated)state.complete=false;
 for(const f of scan.paths.values()){
  const k=key([dataset,f.path]);
  if(!target.has(k)&&target.size>=MAX_PATHS){state.complete=false;continue;}
  const item=target.get(k)??{dataset,path:f.path,types:new Set(),occurrences:0};
  for(const t of f.types)item.types.add(t);
  item.occurrences+=f.occurrences;target.set(k,item);
 }
}
function addGap(target,dataset,category,f,state){
 const k=key([dataset,category,f.path]);
 if(!target.has(k)&&target.size>=MAX_PATHS){state.complete=false;return;}
 const item=target.get(k)??{dataset,category,path:f.path,types:new Set(),record_occurrences:0};
 for(const t of f.types)item.types.add(t);item.record_occurrences++;target.set(k,item);
}
function sorted(map){return [...map.values()].map(x=>({...x,types:[...x.types].sort()})).sort((a,b)=>key([a.dataset,a.category??"",a.path]).localeCompare(key([b.dataset,b.category??"",b.path])));}
export function candidateStatus(adapter,day,latest,previous,existing,connection,bytes){
 if(!connection?.enabled||!adapter.id(connection.providerId))return "connection_not_verified";
 if(!latest)return "no_archive";
 if(previous&&+new Date(latest.fetchedAt)===+new Date(previous.fetchedAt))return "ambiguous_revision";
 if(existing&&+new Date(existing.observedAt)>=+new Date(latest.fetchedAt))return "already_current_or_newer";
 if(!bytes||!bytes.length)return "empty_or_oversized";
 try{
  const payload=adapter.decodeJson(Buffer.from(bytes));
  if(adapter.sha(adapter.canonicalJson(Buffer.from(bytes)))!==latest.hash)return "integrity_mismatch";
  if(adapter.providerIds("sleep",payload).some(x=>x!==connection.providerId))return "identity_mismatch";
  return metadata(adapter,day,payload)?(existing?"eligible_update":"eligible_insert"):"latest_not_metadata";
 }catch{return "invalid_latest_payload";}
}
export async function collect(client,adapter,athleteId,{maxRows=50000,maxMs=180000}={}){
 if(!Number.isSafeInteger(maxRows)||maxRows<1||maxRows>50000||!Number.isSafeInteger(maxMs)||maxMs<1||maxMs>180000)throw Error("audit budget");
 const started=performance.now(),state={complete:true},raw=new Map(),projected=new Map(),stored=new Map(),gaps=new Map(),counts=Object.create(null),days=new Set(),sleep=Object.create(null);
 let scanned=0,cursor=["","",""],compared=0;
 const time=()=>performance.now()-started<maxMs;
 await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
 try{
  await client.query("SET LOCAL statement_timeout = '10s'; SET LOCAL lock_timeout = '2s'; SET LOCAL idle_in_transaction_session_timeout = '30s'");
  for(;;){
   if(!time()||scanned>=maxRows){state.complete=false;break;}
   const batch=await client.query(
    'SELECT dataset,"sourceKey",hash,octet_length(bytes)=0 AS empty_bytes,CASE WHEN octet_length(payload::text)<=$2 THEN payload::text END AS payload_text,COALESCE(octet_length(payload::text)>$2,false) AS oversized FROM garmin_archives WHERE "athleteId"=$1::uuid AND dataset<>$3 AND (dataset,"sourceKey",hash)>($4,$5,$6::char(64)) ORDER BY dataset,"sourceKey",hash LIMIT $7',
    [athleteId,MAX_BYTES,"fit",...cursor,Math.min(4,maxRows-scanned)]);
   if(!batch.rows.length)break;
   for(const a of batch.rows){
    scanned++;cursor=[a.dataset,a.sourceKey,a.hash];
    if(!DATASETS.has(a.dataset)){inc(counts,"unknown_dataset");state.complete=false;continue;}
    const d=counts[a.dataset]??=(Object.create(null));inc(d,"archive_revisions");
    if(a.oversized){inc(d,"oversized_payload");state.complete=false;continue;}
    if(a.payload_text===null){inc(d,a.empty_bytes?"empty_bytes":"null_or_unparsed");if(!a.empty_bytes)state.complete=false;continue;}
    let payload,rows;
    try{payload=adapter.decodeJson(Buffer.from(a.payload_text));}catch{inc(d,"invalid_archived_json");state.complete=false;continue;}
    addShape(raw,a.dataset,shape(payload),state);
    try{rows=normalizedRows(adapter,a.dataset,a.sourceKey,payload);}catch{inc(d,"normalization_failed");state.complete=false;continue;}
    if(!rows.length){inc(d,"no_expected_record");continue;}
    if(rows.length>1024){inc(d,"record_budget_exceeded");state.complete=false;continue;}
    if(rows.some(r=>r.dataset==="sleep_metadata")){inc(d,"metadata_revisions");days.add(a.sourceKey);}
    // Fetch one bounded record at a time; a batch of many large records is not loaded.
    for(const r of rows){
     if(!time()){state.complete=false;break;}
     const e=shape(r.data,r.prefix);addShape(projected,a.dataset,e,state);inc(d,"expected_records");
     const result=await client.query('SELECT "sourceHash",CASE WHEN octet_length(data::text)<=$4 THEN data::text END AS data_text FROM garmin_records WHERE "athleteId"=$1::uuid AND dataset=$2 AND "sourceKey"=$3',[athleteId,r.dataset,r.sourceKey,MAX_BYTES]);
     const found=result.rows[0];
     if(!found){inc(d,"missing_records");continue;}
     if(found.data_text===null){inc(d,"oversized_record");state.complete=false;continue;}
     let storedValue;
     try{storedValue=adapter.decodeJson(Buffer.from(found.data_text));}catch{inc(d,"invalid_stored_json");state.complete=false;continue;}
     const s=shape(storedValue,r.prefix);addShape(stored,a.dataset,s,state);compared++;
     const same=found.sourceHash===a.hash;inc(d,same?"same_hash_comparisons":"different_hash_comparisons");
     const delta=difference(e,s);
     for(const [category,list] of Object.entries(delta)){
      if(list.length)inc(d,category+"_record_comparisons");
      for(const f of list)addGap(gaps,a.dataset,(same?"same_hash_":"different_hash_")+category,f,state);
     }
    }
   }
  }
  const connection=(await client.query('SELECT enabled,"providerId" FROM garmin_connections WHERE "athleteId"=$1::uuid',[athleteId])).rows[0];
  sleep.unique_metadata_days=days.size;sleep.days_checked=0;
  for(const day of days){
   if(!time()){state.complete=false;break;}
   const candidates=(await client.query('SELECT hash,"fetchedAt" FROM garmin_archives WHERE "athleteId"=$1::uuid AND dataset=$2 AND "sourceKey"=$3 ORDER BY "fetchedAt" DESC,hash DESC LIMIT 2',[athleteId,"sleep",day])).rows;
   const existing=(await client.query('SELECT "observedAt" FROM garmin_records WHERE "athleteId"=$1::uuid AND dataset=$2 AND "sourceKey"=$3',[athleteId,"sleep_metadata",day])).rows[0];
   const latest=candidates[0];
   const bytes=latest?(await client.query('SELECT CASE WHEN octet_length(bytes)<=2097152 THEN bytes END AS bytes FROM garmin_archives WHERE "athleteId"=$1::uuid AND dataset=$2 AND "sourceKey"=$3 AND hash=$4',[athleteId,"sleep",day,latest.hash])).rows[0]?.bytes:null;
   const status=candidateStatus(adapter,day,latest,candidates[1],existing,connection,bytes);
   inc(sleep,status);sleep.days_checked++;
  }
 }finally{await client.query("ROLLBACK");}
 const findings=sorted(raw).map(f=>{
  const k=key([f.dataset,f.path]),p=projected.get(k),s=stored.get(k);
  return {...f,expected_types:p?[...p.types].sort():[],stored_types:s?[...s.types].sort():[],classification:!p?"not_in_expected_normalization":!s?"expected_but_not_seen_in_matched_records":"seen_in_matched_records"};
 });
 const byDataset=Object.create(null);
 for(const f of findings){
  const d=byDataset[f.dataset]??=(Object.create(null));inc(d,"archive_paths");inc(d,f.classification);
  if(f.expected_types.length&&f.types.some(t=>!f.expected_types.includes(t)))inc(d,"archive_types_not_expected");
  if(f.expected_types.some(t=>t!=="null"&&!f.stored_types.includes(t)))inc(d,"expected_types_not_seen_in_matched_records");
 }
 return {version:1,event:"archive_shape_coverage",complete:state.complete,archive_revisions_scanned:scanned,record_comparisons:compared,datasets:counts,shape_summary:byDataset,sleep,findings,comparison_gaps:sorted(gaps),limitations:["JSON archive only; binary FIT requires the separate FIT audit.","Archive root wrapper paths may be structural; non-normalized does not imply useful lost data.","Matched stored path sets are not an exhaustive independent scan of all records.","Differences compare path/type presence, not array ordinal or value equality; revisions can differ legitimately.","Sleep eligibility is a snapshot prediction, not authorization or guarantee of later recovery."]};
}
function selfTest(adapter){
 const day="2024-02-29",meta={sleepNeed:{fixture:1}};
 assert.deepEqual(normalizedRows(adapter,"sleep",day,meta),[{dataset:"sleep_metadata",sourceKey:day,data:meta,prefix:[]}]);
 assert.equal(normalizedRows(adapter,"sleep",day,{id:null,calendarDate:null,sleepTimeSeconds:null}).length,0);
 assert.equal(normalizedRows(adapter,"sleep",day,{id:12,calendarDate:day,sleepTimeSeconds:0})[0].dataset,"sleep");
 assert.deepEqual(normalizedRows(adapter,"fitness",day,[{generic:{calendarDate:day,vo2MaxValue:45}}])[0].prefix,[null,"generic"]);
 assert.equal(difference(shape({a:1,b:[2]}),shape({a:null})).missing.length,2);
 assert.equal(difference(shape({a:1}),shape({a:null})).null_only_in_actual.length,1);
 assert.equal(difference(shape({a:[1]}),shape({a:["x"]})).missing_type.length,1);
 const bytes=Buffer.from(JSON.stringify(meta)),latest={hash:adapter.sha(adapter.canonicalJson(bytes)),fetchedAt:new Date("2024-03-01")},connection={enabled:true,providerId:"1"};
 assert.equal(candidateStatus(adapter,day,latest,null,null,connection,bytes),"eligible_insert");
 assert.equal(candidateStatus(adapter,day,latest,latest,null,connection,bytes),"ambiguous_revision");
 assert.equal(candidateStatus(adapter,day,latest,null,{observedAt:latest.fetchedAt},connection,bytes),"already_current_or_newer");
 assert.equal(candidateStatus(adapter,day,{...latest,hash:"x"},null,null,connection,bytes),"integrity_mismatch");
 assert.equal(candidateStatus(adapter,day,latest,null,null,{enabled:false},bytes),"connection_not_verified");
 console.log(JSON.stringify({self_test:"passed",cases:12,mode:"V5 archive shape"}));
}
async function main(){
 const portable=import.meta.url.startsWith("file:///tmp/");
 const adapter=await import(portable?"/app/operator/src/features/garmin/adapters.mjs":"../src/features/garmin/adapters.mjs");
 if(process.argv.length===3&&process.argv[2]==="--self-test"){selfTest(adapter);return;}
 if(process.getuid?.()!==0||process.argv.length!==3||process.argv[2]!=="--confirm-local-audit"){console.error("Root operator and explicit confirmation required.");process.exitCode=1;return;}
 const scoped=process.env.WEB_DATABASE_URL||process.env.WORKER_DATABASE_URL;
 const connectionString=process.env.OPERATOR_DATABASE_URL||(!scoped?process.env.DATABASE_URL:undefined);
 if(!connectionString){console.error("Authorized operator database connection required.");process.exitCode=1;return;}
 const {default:pg}=await import(portable?"/app/operator/node_modules/pg/lib/index.js":"pg");
 const client=new pg.Client({connectionString,connectionTimeoutMillis:5000});
 try{
  await client.connect();
  const result=await client.query("SELECT a.id FROM athlete_profiles a JOIN users u ON a.user_id=u.id WHERE u.role='ATHLETE' AND u.is_active LIMIT 2");
  if(result.rows.length!==1)throw Error("single athlete required");
  const report=await collect(client,adapter,result.rows[0].id);
  const output="/tmp/athlete-v6-archive-shape-"+Date.now()+".json",serialized=JSON.stringify(report,null,2)+"\n";
  writeFileSync(output,serialized,{flag:"wx",mode:0o600});
  const {findings,comparison_gaps,...summary}=report;
  console.log(JSON.stringify({...summary,output,report_sha256:createHash("sha256").update(serialized).digest("hex"),paths:findings.length,gap_paths:comparison_gaps.length}));
  if(!report.complete)process.exitCode=2;
 }catch{console.error("Local archive shape audit failed; no data or credentials logged.");process.exitCode=1;}
 finally{await client.end();}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await main();
AOS_ARCHIVE_SHAPE_142_JS
node -e 'const b=require("fs").readFileSync(process.argv[1]);const h=require("crypto").createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");if(h!=="4b408785dceb7b3b8bc46bc3eaa1725ecae71843"){console.error("File integrity check failed");process.exit(1)}' "$tmp"
node --check "$tmp"
node "$tmp" --self-test
mv -fT -- "$tmp" /tmp/provider-archive-shape-collect.mjs
printf '%s\n' 'AOS_INSTALL_OK'
AOS_ARCHIVE_SHAPE_142_END
