import assert from "node:assert/strict";
import {createHash,randomBytes,randomUUID} from "node:crypto";
import {readFileSync} from "node:fs";
import {PrismaClient} from "@prisma/client";

const url=new URL(process.env.DATABASE_URL??"");
assert.equal(url.pathname,"/athlete_os_test");
assert.ok(["localhost","127.0.0.1"].includes(url.hostname));
const db=new PrismaClient();
const user=await db.user.create({data:{email:randomUUID()+"@example.invalid",displayName:"Fictional benchmark",
 role:"ATHLETE",passwordHash:"benchmark-no-login",mustChangePassword:false,athleteProfile:{create:{garminConnection:{create:{}}}}},
 include:{athleteProfile:true}});
const athlete=user.athleteProfile.id;
const bytes=randomBytes(24);
const hash=createHash("sha256").update(bytes).digest("hex");
const activity="900000000000000077", source=activity+":"+hash;
const date=new Date("2026-01-02T00:00:00Z");
const token="aos_v2_"+randomBytes(32).toString("base64url");
let credential;
const getRss=()=>{
 const pid=process.env.AOS_BENCH_SERVER_PID;
 if(!pid||!/^\d+$/.test(pid)) return null;
 return Number(readFileSync("/proc/"+pid+"/status","utf8").match(/^VmRSS:\s+(\d+)/m)?.[1])||null;
};
const explain=result=>result[0]["QUERY PLAN"][0];
function nodes(plan){return [plan,...(plan.Plans??[]).flatMap(nodes)];}
const summary = plan=>({
 execution_ms:plan["Execution Time"], shared_hit_blocks:plan.Plan["Shared Hit Blocks"],
 shared_read_blocks:plan.Plan["Shared Read Blocks"],
 access:nodes(plan.Plan).map(node=>[node["Node Type"],node["Index Name"]??null]),
});

async function request(path,body) {
 const started=performance.now();
 const response=await fetch("http://localhost:3000/api/integration/v2/"+path,{
  method:"POST",headers:{authorization:"Bearer "+token,"content-type":"application/json"},body:JSON.stringify(body),
 });
 const data=await response.text();
 assert.equal(response.status,200,path+" "+JSON.stringify(response.ok?null:JSON.parse(data).error));
 assert.ok(Buffer.byteLength(data)<=512*1024);
 return {body:JSON.parse(data),elapsed:performance.now()-started,bytes:Buffer.byteLength(data)};
}

try {
 const common={athleteId:athlete,date,observedAt:date,sourceHash:hash,data:{}};
 await db.garminRecord.createMany({data:[
  {...common,dataset:"fit",sourceKey:source,date:null},
  {...common,dataset:"activity",sourceKey:activity,typeKey:"trail_running",groupKey:"running",duration:20400},
 ]});
 await db.garminFile.create({data:{hash,bytes,length:bytes.length}});
 await db.garminFileLink.create({data:{athleteId:athlete,activityId:activity,hash,parserVersion:"synthetic",status:"decoded"}});
 credential=await db.integrationCredential.create({data:{athleteId:athlete,version:2,mode:"live",scopes:["v2:activity","v2:fit"],
  garminConfirmedAt:new Date(),expiresAt:new Date(Date.now()+3600000),name:"fictional benchmark",
  tokenHash:createHash("sha256").update(token).digest("hex")},select:{id:true}});
 const inserted=await db.$executeRaw`
  INSERT INTO garmin_samples ("athleteId",dataset,"sourceKey",series,ordinal,"occurredAt",value,attributes)
  SELECT ${athlete}::uuid,'fit',${source},g.series,i,
    CASE WHEN g.series='recordMesgs' THEN ${date}::timestamptz+i*interval '1 second' END,NULL,
    CASE WHEN g.series='recordMesgs' THEN jsonb_build_object('heartRate',120+i%40,'power',150+i%120,
     'cadence',65+i%25,'enhancedSpeed',3.3,'positionLat',765432,'positionLong',876543)
     ELSE jsonb_build_object('9',i,'10',i%127) END
  FROM (VALUES ('recordMesgs',184648),('233',301781),('534',276596),('unverifiedFixture',55326)) g(series,total)
  CROSS JOIN LATERAL generate_series(0,g.total-1) i`;
 assert.equal(inserted,818351);
 await db.$executeRaw`
  INSERT INTO garmin_records ("athleteId",dataset,"sourceKey",date,"observedAt","sourceHash",data)
  SELECT ${athlete}::uuid,'activity',('8000000000'||lpad(i::text,6,'0')),'2015-01-01'::date+i,
    ${date}::timestamptz,${hash},'{}'::jsonb FROM generate_series(0,3500) i`;
 await db.$executeRaw`ANALYZE garmin_samples`;
 await db.$executeRaw`ANALYZE garmin_records`;
 const sample=explain(await db.$queryRaw`
  EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
  SELECT ordinal,attributes->'heartRate' FROM garmin_samples
  WHERE "athleteId"=${athlete}::uuid AND dataset='fit' AND "sourceKey"=${source}
   AND series='recordMesgs' AND ordinal>100000 ORDER BY ordinal LIMIT 801`);
 const records=explain(await db.$queryRaw`
  EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
  SELECT date,"sourceKey" FROM garmin_records
  WHERE "athleteId"=${athlete}::uuid AND dataset='activity'
    AND date BETWEEN '2026-01-01'::date AND '2026-01-31'::date
    AND (date,"sourceKey")>('2026-01-01'::date,'0')
  ORDER BY date,"sourceKey" LIMIT 101`);
 assert.ok(nodes(sample.Plan).some(node=>node["Index Name"]==="garmin_samples_pkey"));
 assert.ok(nodes(records.Plan).some(node=>node["Index Name"]==="garmin_records_athleteId_dataset_date_sourceKey_idx"));
 const initial=await request("query",{dataset:"activity",start_date:"2026-01-02",end_date:"2026-01-02",fields:["activity_ref"]});
 const activity_ref=initial.body.rows[0].values.activity_ref;
 const files=await request("series",{dataset:"fit",series:"files",activity_ref});
 const file_ref=files.body.rows[0].values.file_ref;
 let count=0,cursor,maxBytes=0,peakRss=getRss();
 const duration=[];
 while(count<20000) {
  const page=await request("series",{dataset:"fit",series:"recordMesgs",file_ref,
   fields:["heartRate","power","elapsed_ms"],limit:800,...(cursor?{cursor}:{})});
  assert.equal(page.body.rows.length,800);
  assert.equal(page.body.rows[0].ordinal,count);
  assert.equal(page.body.rows.at(-1).ordinal,count+799);
  assert.ok(page.body.rows.every(row=>!Object.hasOwn(row.values,"positionLat")&&!Object.hasOwn(row.values,"positionLong")));
  maxBytes=Math.max(maxBytes,page.bytes);
  const rss=getRss();
  if(rss!==null) peakRss=Math.max(peakRss??0,rss);
  count+=page.body.rows.length;
  duration.push(page.elapsed);
  cursor=page.body.next_cursor;
  assert.ok(cursor);
 }
 assert.equal(count,20000);
 const sorted=duration.slice().sort((a,b)=>a-b);
 console.log(JSON.stringify({scoped_synthetic_samples:inserted,record_plan:summary(records),sample_plan:summary(sample),
  http_samples:count,pages:duration.length,http_total_ms:Math.round(duration.reduce((sum,n)=>sum+n,0)),
  http_p95_ms:Math.round(sorted[Math.ceil(sorted.length*.95)-1]),max_response_bytes:maxBytes,peak_web_rss_kib:peakRss}));
} finally {
 if(credential) {
  await db.integrationAccessEvent.deleteMany({where:{credentialId:credential.id}});
  await db.integrationCredential.delete({where:{id:credential.id}});
 }
 await db.garminConnection.delete({where:{athleteId:athlete}});
 await db.garminFile.deleteMany({where:{hash}});
 await db.athleteProfile.delete({where:{id:athlete}});
 await db.user.delete({where:{id:user.id}});
 await db.$disconnect();
}
