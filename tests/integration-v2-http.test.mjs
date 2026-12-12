import assert from "node:assert/strict";
import {createHash,randomBytes,randomUUID} from "node:crypto";
import {setTimeout as delay} from "node:timers/promises";
import {PrismaClient} from "@prisma/client";
import {Encoder,Profile} from "@garmin/fitsdk";
import {saveFiles} from "../src/features/garmin/worker.mjs";
import {decodeFit,sha} from "../src/features/garmin/adapters.mjs";
import {recoverSleepContext} from "../scripts/integration-v2-sleep-backfill.mjs";

assert.equal(new URL(process.env.DATABASE_URL??"").pathname,"/athlete_os_test");
const db=new PrismaClient();
const origin="http://localhost:3000/api/integration/";
const day="2026-01-02",date=new Date(day+"T00:00:00Z");
const base={start_date:day,end_date:day,dataset:"activity"};
const users=[],owners=[],credentials=[],hashes=[];
const secrets=[];
const marker="fixture-private-location-data";
const scope=["activity","detail","catalog","health","heart","hrv","fitness","fit","body","races","sleep","sleep_context"];
async function owner(){
 const user=await db.user.create({data:{email:randomUUID()+"@example.invalid",displayName:"Fictional V2 athlete",
  passwordHash:"synthetic-no-login",role:"ATHLETE",mustChangePassword:false,athleteProfile:{create:{garminConnection:{create:{}}}}},
  include:{athleteProfile:true}});
 users.push(user.id);
 owners.push(user.athleteProfile.id);
 return user.athleteProfile.id;
}
async function credential(athleteId,{version=2,mode="synthetic",datasets=scope,expired=false,revoked=false}={}){
 const token="aos_v"+version+"_"+randomBytes(32).toString("base64url");
 secrets.push(token);
 const {id}=await db.integrationCredential.create({data:{athleteId,mode,version,name:"Fictional V2 grant",
  tokenHash:createHash("sha256").update(token).digest("hex"),
  scopes:datasets.map(s=>version===2?"v2:"+s:s),garminConfirmedAt:mode==="live"?new Date():null,
  expiresAt:new Date(Date.now()+(expired?-1:3600000)),revokedAt:revoked?new Date():null},select:{id:true}});
 credentials.push(id);
 return {token,id};
}
async function call(path,token,status,body,version="v2"){
 const headers={...(token?{authorization:"Bearer "+token}:{}),...(body===undefined?{}:{"content-type":"application/json"})};
 const raw=await fetch(origin+version+path,{headers,redirect:"manual",
  ...(body===undefined?{}:{method:"POST",body:typeof body==="string"?body:JSON.stringify(body)})});
 assert.match(raw.headers.get("cache-control")??"",/no-store/);
 assert.match(raw.headers.get("vary")??"",/Authorization/i);
 const text=await raw.text();
 assert.equal(secrets.some(a=>text.includes(a))||text.includes(marker),false);
 assert.ok(Buffer.byteLength(text)<512*1024);
 const json=JSON.parse(text);
 assert.equal(raw.status,status,path+" responded "+JSON.stringify(json.error??null));
 return json;
}
async function fitFixture(athleteId,activityId){
 const encoder=new Encoder();
 encoder.onMesg(Profile.MesgNum.FILE_ID,{type:"activity",manufacturer:"development",timeCreated:date,serialNumber:4785634});
 encoder.onMesg(Profile.MesgNum.SESSION,{timestamp:date,sport:"swimming",firstLapIndex:0,numLaps:1,totalTimerTime:300});
 encoder.onMesg(Profile.MesgNum.SESSION,{timestamp:date,sport:"cycling",firstLapIndex:1,numLaps:1,totalTimerTime:900});
 encoder.onMesg(Profile.MesgNum.RECORD,{timestamp:date,heartRate:0,power:200,positionLat:123456,positionLong:234567});
 encoder.onMesg(Profile.MesgNum.RECORD,{timestamp:new Date(+date+1000),heartRate:147,power:210,positionLat:123457,positionLong:234569});
 const bytes=encoder.close(),hash=sha(bytes);
 hashes.push(hash);
 await db.$transaction(tx=>saveFiles(tx,{athleteId,dataset:"fit",subject:activityId},[{bytes,hash,messages:decodeFit(bytes)}],hash,date));
}

try {
 const a=await owner(),b=await owner(),aLive=await credential(a,{mode:"live"}),bLive=await credential(b,{mode:"live"});
 const aDemo=await credential(a),v1=await credential(a,{version:1,datasets:["activities"]});
 const limited=await credential(a,{datasets:["heart"]});
 const expired=await credential(a,{expired:true,mode:"live"}),revoked=await credential(a,{revoked:true});
 await call("/status",undefined,401);
 await call("/status",v1.token,401);
 await call("/status",aDemo.token,401,undefined,"v1");
 await call("/status",expired.token,401);
 await call("/status",revoked.token,401);
 assert.equal((await call("/status",aDemo.token,200)).read_only,true);
 assert.deepEqual((await call("/datasets",limited.token,200)).datasets.map(d=>d.dataset),["heart"]);
 assert.equal((await call("/coverage",aDemo.token,200)).production_verified,false);
 await call("/datasets/unknown",aDemo.token,404);
 await call("/datasets/fit",limited.token,403);
 assert.ok((await call("/datasets/fit?series=recordMesgs",aDemo.token,200)).fields.some(f=>f.name==="elapsed_ms"));
 await call("/datasets/fit?series=gpsMetadataMesgs",aDemo.token,404);
 await call("/status?unknown=1",aDemo.token,400);
 await call("/query",aDemo.token,400,{...base,fields:["data"]});
 await call("/query",aDemo.token,400,{...base,fields:["date"],athleteId:b});
 await call("/query",aDemo.token,413,"x".repeat(17*1024));
 await call("/series",aDemo.token,400,{dataset:"fit",series:"534",fields:["1"]});
 assert.ok((await call("/catalog",aDemo.token,200)).rows.some(row=>row.values.activity_type==="triathlon"));

 const demo=await call("/query",aDemo.token,200,{...base,start_date:"2026-12-01",end_date:"2026-12-01",
  fields:["activity_ref","distance"],limit:1});
 assert.equal(demo.rows[0].values.distance,25000);
 assert.equal(demo.partial,true);
 const next=await call("/query",aDemo.token,200,{...base,start_date:"2026-12-01",end_date:"2026-12-01",
  fields:["activity_ref","distance"],limit:1,cursor:demo.next_cursor});
 assert.equal(next.rows[0].values.distance,1000);
 await call("/query",aDemo.token,400,{...base,start_date:"2026-12-01",end_date:"2026-12-01",
  fields:["date"],limit:1,cursor:demo.next_cursor});
 await db.integrationCredential.update({where:{id:limited.id},data:{requests:30,windowStart:new Date()}});
 await call("/status",limited.token,429);
 await db.integrationCredential.update({where:{id:limited.id},data:{requests:30,windowStart:new Date(Date.now()-61000)}});
 await call("/status",limited.token,200);

 if(process.env.TEST_INTEGRATION_V2_LIVE!=="true") {
  await call("/status",aLive.token,403);
  console.log("V2 synthetic HTTP, version separation, limits and live activation denial passed");
 } else {
  const otherKey="910000000000000003";
  const parent="910000000000000001",child="910000000000000002";
  const shared={observedAt:date,date,sourceHash:"a".repeat(64)};
  await db.garminRecord.createMany({data:[
   {...shared,athleteId:a,dataset:"activity",sourceKey:parent,typeKey:"triathlon",groupKey:"multisport",data:{activityName:marker,averageHR:null}},
   {...shared,athleteId:a,dataset:"activity",sourceKey:child,typeKey:"snowshoeing",groupKey:"winter",parentId:parent,distance:0,data:{startLatitude:993.234}},
   {...shared,athleteId:b,dataset:"activity",sourceKey:otherKey,typeKey:"paddling",groupKey:"water",distance:99999,data:{}},
   {...shared,athleteId:a,dataset:"detail",sourceKey:parent,data:{summaryDTO:{duration:1200,averageHR:0,positionLat:631.3},metadataDTO:{childIds:[child]}}},
   {...shared,athleteId:a,dataset:"catalog",sourceKey:"snowshoeing",date:null,data:{parent:"winter",displayName:marker}},
   {...shared,athleteId:a,dataset:"heart",sourceKey:day,data:{restingHeartRate:0}},
   {...shared,athleteId:a,dataset:"hrv",sourceKey:day,data:{hrvSummary:{lastNightAvg:47,status:"BALANCED"}}},
   {...shared,athleteId:a,dataset:"health",sourceKey:"2099-01-01",date:new Date("2099-01-01"),data:{totalSteps:42}},
  ]});
  await db.garminSample.createMany({data:[
   {athleteId:a,dataset:"heart",sourceKey:day,series:"heartRate",ordinal:0,occurredAt:date,value:0,attributes:[1,0]},
   {athleteId:a,dataset:"heart",sourceKey:day,series:"heartRate",ordinal:2,occurredAt:date,value:null,attributes:[1,null]},
   {athleteId:a,dataset:"hrv",sourceKey:day,series:"hrv",ordinal:1,occurredAt:date,value:47,attributes:{freeText:marker}},
  ]});
  await fitFixture(a,parent);
  // CP-04: legacy/unknown numeric FIT event codes must stay withheld.
  // Synthetic indexed attributes reproduce the observed mixed storage kinds.
  await db.garminSample.createMany({data:[
   {athleteId:a,dataset:"fit",sourceKey:parent+":"+hashes[0],series:"eventMesgs",ordinal:0,occurredAt:date,attributes:{event:"timer"}},
   {athleteId:a,dataset:"fit",sourceKey:parent+":"+hashes[0],series:"eventMesgs",ordinal:1,occurredAt:date,attributes:{event:255}},
   {athleteId:a,dataset:"fit",sourceKey:parent+":"+hashes[0],series:"eventMesgs",ordinal:2,occurredAt:date,attributes:{event:"255"}},
   {athleteId:a,dataset:"fit",sourceKey:parent+":"+hashes[0],series:"eventMesgs",ordinal:3,occurredAt:date,attributes:{event:null}},
  ]});
  const fields=["activity_type","activity_family","activity_ref","distance","averageHR"];
  const first=await call("/query",aLive.token,200,{...base,fields,limit:1});
  assert.equal(first.rows[0].values.activity_type,"triathlon");assert.equal(first.rows[0].values.averageHR,null);
  assert.equal(first.partial,true);assert.ok(first.next_cursor);
  const second=await call("/query",aLive.token,200,{...base,fields,limit:1,cursor:first.next_cursor});
  assert.equal(second.rows[0].values.distance,0);
  assert.ok(second.rows[0].missing.includes("averageHR"));
  assert.equal(second.next_cursor,null);
  const activity_ref=first.rows[0].values.activity_ref;
  assert.equal(JSON.stringify(first).includes(parent),false);
  await call("/query",bLive.token,400,{...base,fields,limit:1,cursor:first.next_cursor});
  await call("/query",bLive.token,400,{...base,fields,activity_ref});
  await call("/query",aLive.token,400,{...base,fields,activity_ref:demo.rows[0].values.activity_ref});
  const children=await call("/query",aLive.token,200,{...base,fields:["activity_type","parent_ref"],parent_ref:activity_ref});
  assert.deepEqual(children.rows.map(r=>r.values.activity_type),["snowshoeing"]);
  const filtered=await call("/query",aLive.token,200,{...base,fields:["activity_type"],
   filters:[{field:"activity_type",op:"eq",value:"snowshoeing"},{field:"activity_family",op:"eq",value:"winter"}]});
  assert.equal(filtered.rows.length,1);
  const aggregate=await call("/query",aLive.token,200,{...base,aggregations:[{op:"count"},{field:"distance",op:"sum"}]});
  assert.deepEqual(aggregate.values,{count:2,sum_distance:0});
  assert.deepEqual((await call("/catalog",aLive.token,200)).rows.map(r=>r.values.activity_type),["snowshoeing"]);
  assert.equal((await call("/query",aLive.token,200,{...base,dataset:"detail",fields:["duration","averageHR"],activity_ref})).rows[0].values.averageHR,0);
  const files=await call("/series",aLive.token,200,{dataset:"fit",series:"files",activity_ref});
  assert.equal(files.rows[0].values.available,true);
  const file_ref=files.rows[0].values.file_ref;
  assert.equal(JSON.stringify(files).includes(hashes[0]),false);
  const sessions=await call("/series",aLive.token,200,{dataset:"fit",series:"sessionMesgs",file_ref,fields:["sport","firstLapIndex"]});
  assert.deepEqual(sessions.rows.map(r=>[r.ordinal,r.values.sport,r.values.firstLapIndex]),[[0,"swimming",0],[1,"cycling",1]]);
  const events=await call("/series",aLive.token,200,{dataset:"fit",series:"eventMesgs",file_ref,fields:["event"]});
  assert.deepEqual(events.rows.map(row=>[row.ordinal,row.values,row.missing]),[
   [0,{event:"timer"},[]],[1,{},["event"]],[2,{},["event"]],[3,{event:null},[]],
  ]);
  const sampleQuery={dataset:"fit",series:"recordMesgs",file_ref,fields:["heartRate","elapsed_ms","power"],limit:1};
  const page=await call("/series",aLive.token,200,sampleQuery);
  assert.deepEqual(page.rows[0],{ordinal:0,values:{heartRate:0,elapsed_ms:0,power:200},missing:[]});
  const last=await call("/series",aLive.token,200,{...sampleQuery,cursor:page.next_cursor});
  assert.deepEqual(last.rows[0].values,{heartRate:147,elapsed_ms:1000,power:210});
  await call("/series",bLive.token,400,sampleQuery);
  await call("/series",aLive.token,400,{...sampleQuery,fields:["positionLat"]});
  assert.deepEqual((await call("/series",aLive.token,200,{dataset:"heart",date:day,series:"heartRate",fields:["bpm"]})).rows
   .map(row=>[row.ordinal,row.values.bpm]),[[0,0],[2,null]]);
  assert.equal((await call("/series",aLive.token,200,{dataset:"hrv",date:day,series:"hrv",fields:["hrv_ms"]})).rows[0].values.hrv_ms,47);
  await call("/query",aLive.token,422,{start_date:"2099-01-01",end_date:"2099-01-01",dataset:"health",fields:["totalSteps"]});
  const payload={id:null,sleepNeed:{baseline:450},nextSleepNeed:{calendarDate:"2026-01-03",actual:480},
   napTimeSeconds:1200,dailyNapDTOS:[null,{napTimeSec:1200,napSource:0}]};
  await db.garminArchive.create({data:{athleteId:a,dataset:"sleep",sourceKey:day,hash:"c".repeat(64),bytes:Buffer.from("{}"),payload}});
  const repair={athleteId:a,from:day,to:day};
  assert.equal((await recoverSleepContext(db,repair)).recoverable,1);
  assert.equal(await db.garminRecord.count({where:{athleteId:a,dataset:"sleep_context"}}),0);
  assert.equal((await recoverSleepContext(db,{...repair,apply:true})).inserted,1);
  assert.equal((await recoverSleepContext(db,{...repair,apply:true})).unchanged,1);
  const sleep=await call("/query",aLive.token,200,{...base,dataset:"sleep_context",fields:["target_date","nap_seconds","sleepNeed_baseline_min"]});
  assert.deepEqual(sleep.rows[0].values,{target_date:"2026-01-03",nap_seconds:1200,sleepNeed_baseline_min:450});
  const naps=await call("/series",aLive.token,200,{dataset:"sleep_context",date:day,series:"nap",fields:["duration","source_code"]});
  assert.deepEqual(naps.rows[0],{ordinal:1,values:{duration:1200,source_code:0},missing:[]});
  console.log("V2 live-mode contracts passed against disposable fictional PostgreSQL data");
 }
 const slow=await credential(a);
 const blocked=await credential(a);
 const reader=new ReadableStream({start(controller){controller.enqueue(new TextEncoder().encode("{"));}});
 const firstSlow=fetch(origin+"v2/query",{method:"POST",duplex:"half",body:reader,
  headers:{authorization:"Bearer "+slow.token,"content-type":"application/json"}});
 let charged=false;
 for(let i=0;i<30;i++) {
  if((await db.integrationCredential.findUniqueOrThrow({where:{id:slow.id},select:{requests:true}})).requests>0) {
   charged=true;break;
  }
  await delay(20);
 }
 assert.equal(charged,true);
 await call("/query",blocked.token,429,{...base,fields:["date"]});
 await call("/status",blocked.token,200);
 const timed=await firstSlow;
 assert.equal(timed.status,503);
 assert.deepEqual(await timed.json(),{error:{code:"deadline_exceeded"}});
 await call("/query",blocked.token,200,{...base,fields:["date"]});

 // A disconnected request must not keep the heavy admission slot indefinitely.
 const cancelled=new AbortController();
 const hanging=new ReadableStream({start(controller){controller.enqueue(new TextEncoder().encode("{"));}});
 const aborted=fetch(origin+"v2/query",{method:"POST",duplex:"half",body:hanging,signal:cancelled.signal,
  headers:{authorization:"Bearer "+slow.token,"content-type":"application/json"}}).catch(error=>error);
 for(let i=0;i<30;i++) {
  if((await db.integrationCredential.findUniqueOrThrow({where:{id:slow.id},select:{requests:true}})).requests>=2) break;
  await delay(20);
 }
 cancelled.abort();
 assert.equal((await aborted).name,"AbortError");
 let available=false;
 for(let i=0;i<20;i++) {
  const recovered=await fetch(origin+"v2/query",{method:"POST",body:JSON.stringify({...base,fields:["date"]}),
   headers:{authorization:"Bearer "+blocked.token,"content-type":"application/json"}});
  await recovered.arrayBuffer();
  if(recovered.status===200) {available=true;break;}
  assert.equal(recovered.status,429);
  await delay(120);
 }
 assert.equal(available,true);
 console.log("V2 heavy admission, light-request independence, body timeout and cancellation recovery passed");
 assert.ok(await db.integrationAccessEvent.count({where:{credentialId:aDemo.id,operation:"v2.status"}}));
} finally {
 await db.integrationAccessEvent.deleteMany({where:{credentialId:{in:credentials}}});
 await db.integrationCredential.deleteMany({where:{id:{in:credentials}}});
 await db.garminConnection.deleteMany({where:{athleteId:{in:owners}}});
 await db.garminFile.deleteMany({where:{hash:{in:hashes}}});
 await db.athleteProfile.deleteMany({where:{id:{in:owners}}});
 await db.user.deleteMany({where:{id:{in:users}}});
 await db.$disconnect();
}
