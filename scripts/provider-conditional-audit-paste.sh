bash <<'AOS_CONDITIONAL_22_END'
set -eu
[ "$(id -u)" = 0 ] || { echo 'Root required'; exit 1; }
umask 077
tmp=$(mktemp /tmp/aos-conditional.XXXXXXXX.mjs)
trap 'rm -f -- "$tmp"' EXIT
cat > "$tmp" <<'AOS_CONDITIONAL_22_JS'
// V5-compatible, count-only, read-only seven-candidate semantic audit.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
const pairs=[["avgStrideLength","strideLength","avgStepLength",10],["avgVerticalOscillation","verticalOscillation","avgVerticalOscillation",10],["maxDoubleCadence","maxRunCadence","maxCadence",0.5]];
const inc=(o,k)=>{o[k]=(o[k]??0)+1};
const num=v=>typeof v==="number"&&Number.isFinite(v);
const pos=v=>num(v)&&v>0;
const obj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const near=(a,b)=>Math.abs(a-b)<=Math.max(1e-6,Math.abs(b)*0.02);
function compare(s,a,b,scale=1){
 if(a==null){inc(s,"candidate_missing");if(pos(b))inc(s,"existing_only_positive");return;}
 inc(s,"candidate_present");
 if(!pos(a)){inc(s,num(a)&&a===0?"candidate_zero":"candidate_invalid");return;}
 if(b==null){inc(s,"counterpart_missing");return;}
 if(!pos(b)){inc(s,num(b)&&b===0?"counterpart_zero":"counterpart_invalid");return;}
 inc(s,"positive_pairs");
 if(a*scale===b)inc(s,"exact_scaled");
 if(near(a*scale,b))inc(s,"within_2pct_scaled");
 else inc(s,"outside_2pct_scaled");
}
function utc(v){
 if(typeof v!=="string")return null;
 const n=v.replace(" ","T");
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})?$/.test(n))return null;
 const wall=Date.parse(n.slice(0,19)+"Z");
 if(!Number.isFinite(wall)||new Date(wall).toISOString().slice(0,19)!==n.slice(0,19))return null;
 const t=Date.parse(/(?:Z|[+-]\d{2}:\d{2})$/.test(n)?n:n+"Z");
 return Number.isFinite(t)?t:null;
}
function timeCompare(s,raw,other){
 if(raw==null){inc(s,"candidate_missing");return;}
 inc(s,"candidate_present");
 if(!Number.isSafeInteger(raw)||raw<0||raw>253402300799999){inc(s,"candidate_invalid");return;}
 if(other==null||!Number.isFinite(other)){inc(s,"counterpart_missing");return;}
 inc(s,"paired");
 if(raw===other)inc(s,"exact_ms");
 else if(Math.abs(raw-other)<=1000)inc(s,"within_1s_not_exact");
 else inc(s,"outside_1s");
}
function zoneCompare(s,zone,local,gmt){
 if(zone==null){inc(s,"zone_missing");return;}
 if(typeof zone!=="string"||zone.length>128){inc(s,"zone_invalid");return;}
 let fmt;
 try{fmt=new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});}
 catch{inc(s,"zone_invalid");return;}
 inc(s,"zone_recognized");
 if(typeof local!=="string"||! /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?$/.test(local)||utc(local)===null||gmt===null){inc(s,"clock_pair_unavailable");return;}
 const parts=Object.fromEntries(fmt.formatToParts(new Date(gmt)).map(p=>[p.type,p.value]));
 const wall=parts.year+"-"+parts.month+"-"+parts.day+"T"+parts.hour+":"+parts.minute+":"+parts.second;
 inc(s,"clock_pairs");
 if(wall===local.replace(" ","T").slice(0,19))inc(s,"wall_clock_match_second");
 else inc(s,"wall_clock_mismatch");
}
function fitnessCount(s,sourceKey,sport){
 const branch=sourceKey.startsWith("generic:")?"generic":sourceKey.startsWith("cycling:")?"cycling":"other";
 const d=s[branch]??={};inc(d,"records");
 if(sport==null)inc(d,"missing");
 else if(sport==="RUNNING")inc(d,"RUNNING");
 else if(sport==="CYCLING")inc(d,"CYCLING");
 else inc(d,"other_or_invalid");
}
function activityId(v){return typeof v==="number"&&Number.isSafeInteger(v)&&v>0?String(v):typeof v==="string"&&/^[1-9]\d{0,31}$/.test(v)?v:null;}
export async function collect(client,{maxRows=50000,maxMs=180000}={}){
 if(!Number.isSafeInteger(maxRows)||maxRows<1||maxRows>50000||!Number.isSafeInteger(maxMs)||maxMs<1||maxMs>180000)throw Error("budget");
 const started=performance.now(),datasets={},running={},times={occurred_at:{},startTimeGMT:{},detail_occurred_at:{}},timezone={start:{},end:{}},fitness={},bodyBattery={},uniqueRefs=new Set(),matchedRefs=new Set();let rows=0,complete=true,oversize=0;
 for(const [a] of pairs)running[a]={all:{},running:{},other:{},unknown:{}};
 const budget=()=>rows<maxRows&&performance.now()-started<maxMs;
 await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
 try{
  await client.query("SET LOCAL statement_timeout = '10s'; SET LOCAL lock_timeout = '2s'; SET LOCAL idle_in_transaction_session_timeout = '30s'");
  const owner=await client.query("SELECT a.id FROM athlete_profiles a JOIN users u ON a.user_id=u.id WHERE u.role='ATHLETE' AND u.is_active LIMIT 2");
  if(owner.rows.length!==1)throw Error("single athlete");
  const athlete=owner.rows[0].id;
  for(const dataset of ["activity","detail","fitness","health"]){
   let cursor="";datasets[dataset]=0;
   for(;;){
    if(!budget()){complete=false;break;}
    const batch=await client.query('SELECT "sourceKey","occurredAt","groupKey","parentId",CASE WHEN octet_length(data::text)<=4194304 THEN data ELSE NULL END AS data FROM garmin_records WHERE "athleteId"=$1::uuid AND dataset=$2 AND "sourceKey">$3 ORDER BY "sourceKey" LIMIT $4',[athlete,dataset,cursor,Math.min(4,maxRows-rows)]);
    if(!batch.rows.length)break;
    let details=new Map(),fits=new Map(),links=new Set();
    if(dataset==="activity"){
     const detail=await client.query('SELECT "sourceKey","occurredAt",CASE WHEN octet_length(data::text)<=4194304 THEN data END AS data FROM garmin_records WHERE "athleteId"=$1::uuid AND dataset=$2 AND "sourceKey"=ANY($3::text[])',[athlete,"detail",batch.rows.map(r=>r.sourceKey)]);
     details=new Map(detail.rows.map(r=>[r.sourceKey,r]));
     const f=await client.query("SELECT a.\"sourceKey\",s.attributes->'avgStepLength' AS \"avgStepLength\",s.attributes->'avgVerticalOscillation' AS \"avgVerticalOscillation\",s.attributes->'maxCadence' AS \"maxCadence\",s.attributes->'sport' AS sport FROM garmin_records a JOIN LATERAL (SELECT l.hash FROM garmin_file_links l JOIN garmin_records f ON f.\"athleteId\"=l.\"athleteId\" AND f.dataset='fit' AND f.\"sourceKey\"=l.\"activityId\"||':'||l.hash WHERE l.\"athleteId\"=a.\"athleteId\" AND l.\"activityId\"=a.\"sourceKey\" AND l.status='decoded' ORDER BY l.\"fetchedAt\" DESC,l.hash DESC LIMIT 1) revision ON true JOIN LATERAL (SELECT x.attributes FROM garmin_samples x WHERE x.\"athleteId\"=a.\"athleteId\" AND x.dataset='fit' AND x.\"sourceKey\"=a.\"sourceKey\"||':'||revision.hash AND x.series='sessionMesgs' AND (SELECT count(*) FROM garmin_samples z WHERE z.\"athleteId\"=x.\"athleteId\" AND z.dataset=x.dataset AND z.\"sourceKey\"=x.\"sourceKey\" AND z.series=x.series)=1 LIMIT 1) s ON true WHERE a.\"athleteId\"=$1::uuid AND a.dataset='activity' AND a.\"parentId\" IS NULL AND a.\"sourceKey\"=ANY($2::text[])",[athlete,batch.rows.map(r=>r.sourceKey)]);
     fits=new Map(f.rows.map(r=>[r.sourceKey,r]));
    }
    if(dataset==="health"){
     const ids=new Set();
     for(const r of batch.rows)for(const e of Array.isArray(r.data?.bodyBatteryActivityEventList)?r.data.bodyBatteryActivityEventList:[]){const id=activityId(e?.activityId);if(id)ids.add(id);if(ids.size>4096)throw Error("join budget");}
     if(ids.size){const q=await client.query("SELECT \"sourceKey\" FROM garmin_records WHERE \"athleteId\"=$1::uuid AND dataset='activity' AND \"sourceKey\"=ANY($2::text[])",[athlete,[...ids]]);links=new Set(q.rows.map(r=>r.sourceKey));}
    }
    for(const r of batch.rows){
     cursor=r.sourceKey;rows++;datasets[dataset]++;
     if(!obj(r.data)){complete=false;oversize++;continue;}
     const d=r.data;
     if(dataset==="activity"){
      const detail=details.get(r.sourceKey),summary=detail?.data?.summaryDTO,fit=fits.get(r.sourceKey);
      if(detail&&detail.data===null){complete=false;oversize++;}
      const group=r.groupKey==="running"?"running":r.groupKey==null?"unknown":"other";
      for(const [a,b,f,scale] of pairs)for(const bucket of ["all",group]){
       const s=running[a][bucket];
       if(!s.activity)s.activity={};if(!s.detail)s.detail={};if(!s.fit)s.fit={};if(!s.fit_running_confirmed)s.fit_running_confirmed={};
       compare(s.activity,d[a],d[b]);compare(s.detail,d[a],summary?.[b]);compare(s.fit,d[a],fit?.[f],scale);
       if(group==="running"&&fit?.sport==="running")compare(s.fit_running_confirmed,d[a],fit[f],scale);
      }
      timeCompare(times.occurred_at,d.beginTimestamp,r.occurredAt==null?null:+new Date(r.occurredAt));
      timeCompare(times.startTimeGMT,d.beginTimestamp,utc(d.startTimeGMT));
      timeCompare(times.detail_occurred_at,d.beginTimestamp,detail?.occurredAt==null?null:+new Date(detail.occurredAt));
     }else if(dataset==="detail"){
      const summary=d.summaryDTO,zone=d.timeZoneUnitDTO?.timeZone;
      zoneCompare(timezone.start,zone,summary?.startTimeLocal,utc(summary?.startTimeGMT));
      zoneCompare(timezone.end,zone,summary?.endTimeLocal,utc(summary?.endTimeGMT));
     }else if(dataset==="fitness")fitnessCount(fitness,r.sourceKey,d.sport);
     else for(const e of Array.isArray(d.bodyBatteryActivityEventList)?d.bodyBatteryActivityEventList:[]){
      inc(bodyBattery,"events");
      if(e?.activityId==null){inc(bodyBattery,"reference_missing");continue;}
      const id=activityId(e.activityId);
      if(!id){inc(bodyBattery,"reference_invalid");continue;}
      uniqueRefs.add(id);inc(bodyBattery,"valid_reference_occurrences");
      if(links.has(id)){matchedRefs.add(id);inc(bodyBattery,"same_owner_match");}else inc(bodyBattery,"no_same_owner_match");
     }
    }
   }
   if(!budget()){complete=false;break;}
  }
 }finally{await client.query("ROLLBACK");}
 bodyBattery.unique_valid_refs=uniqueRefs.size;bodyBattery.unique_same_owner_refs=matchedRefs.size;
 return {version:1,event:"conditional_semantic_audit",complete,rows_scanned:rows,oversize_or_invalid:oversize,dataset_rows:datasets,running,times,timezone,fitness,bodyBattery,limitations:["Positive comparisons only; exact or tolerance counts do not prove universal semantics.","Running group and FIT sport are counted separately; no new API projection or provider permission.","Body Battery references matched only in same athlete records; cross-scope access still needs design.","Timezone comparison uses wall-clock seconds, not end-to-end timezone correctness."]};
}
function selfTest(){
 const a={};compare(a,100,1000,10);assert.equal(a.exact_scaled,1);
 const b={};compare(b,100,null);assert.equal(b.counterpart_missing,1);
 const c={};compare(c,0,0);assert.equal(c.candidate_zero,1);
 const d={};timeCompare(d,1000,1001);assert.equal(d.within_1s_not_exact,1);
 assert.equal(utc("2026-02-30 10:00:00"),null);
 assert.equal(utc("2026-12-01 10:00:00"),Date.UTC(2026,11,1,10));
 const z={};zoneCompare(z,"Asia/Tehran","2026-12-01 13:30:00",Date.UTC(2026,11,1,10));assert.equal(z.wall_clock_match_second,1);
 const zz={};zoneCompare(zz,"Invalid/Zone","2026-12-01 13:30:00",0);assert.equal(zz.zone_invalid,1);
 const f={};fitnessCount(f,"cycling:fixture","CYCLING");assert.equal(f.cycling.CYCLING,1);
 fitnessCount(f,"generic:fixture","PRIVATE_FIXTURE");assert.equal(f.generic.other_or_invalid,1);assert.ok(!JSON.stringify(f).includes("PRIVATE_FIXTURE"));
 assert.equal(activityId(123),"123");assert.equal(activityId(Number.MAX_SAFE_INTEGER+1),null);
 console.log(JSON.stringify({self_test:"passed",cases:12,mode:"V5 conditional semantic audit"}));
}
async function main(){
 if(process.argv.length===3&&process.argv[2]==="--self-test"){selfTest();return;}
 if(process.getuid?.()!==0||process.argv.length!==3||process.argv[2]!=="--confirm-local-audit"){console.error("Root operator and explicit confirmation required.");process.exitCode=1;return;}
 const scoped=process.env.WEB_DATABASE_URL||process.env.WORKER_DATABASE_URL;
 const connectionString=process.env.OPERATOR_DATABASE_URL||(!scoped?process.env.DATABASE_URL:undefined);
 if(!connectionString){console.error("Authorized operator database connection required.");process.exitCode=1;return;}
 let client;
 try{
  const {default:pg}=await import(import.meta.url.startsWith("file:///tmp/")?"/app/operator/node_modules/pg/lib/index.js":"pg");
  client=new pg.Client({connectionString,connectionTimeoutMillis:5000});await client.connect();
  const report=await collect(client),serialized=JSON.stringify(report,null,2)+"\n",output="/tmp/athlete-v6-conditional-semantic-"+Date.now()+".json";
  writeFileSync(output,serialized,{flag:"wx",mode:0o600});
  console.log(JSON.stringify({...report,output,report_sha256:createHash("sha256").update(serialized).digest("hex")}));
  if(!report.complete)process.exitCode=2;
 }catch{console.error("Local conditional semantic audit failed; no data or credentials logged.");process.exitCode=1;}
 finally{if(client)await client.end();}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await main();
AOS_CONDITIONAL_22_JS
node -e 'const b=require("fs").readFileSync(process.argv[1]);const h=require("crypto").createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");if(h!=="8a0386b2e5e8c36dedcb5d7cb469a689502b8433"){console.error("File integrity check failed");process.exit(1)}' "$tmp"
node --check "$tmp"
node "$tmp" --self-test
mv -fT -- "$tmp" /tmp/provider-conditional-audit.mjs
printf '%s\n' 'AOS_INSTALL_OK'
AOS_CONDITIONAL_22_END
