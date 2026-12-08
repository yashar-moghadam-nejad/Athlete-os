import test from "node:test";
import assert from "node:assert/strict";
import {randomUUID,randomBytes} from "node:crypto";
import {PrismaClient} from "@prisma/client";
import pg from "pg";
import {auditStoredShapes} from "../scripts/audit-provider-shape.mjs";
import {readProvider} from "../src/features/integration/v2/provider-read.ts";
import {readManual} from "../src/features/integration/v2/source.ts";
import {querySchema,runQuery} from "../src/features/integration/v2/query.ts";
import {fitDefinitions} from "../src/features/integration/v2/fit-contract.ts";
import {registry} from "../src/features/integration/v2/registry.ts";
const day=new Date("2026-12-01T00:00:00Z");
const base={start_date:"2026-12-01",end_date:"2026-12-01",limit:100};
const query=(dataset,extra={})=>querySchema.parse({...base,dataset,...extra});
test("disposable PostgreSQL V6 projections, owner isolation, scopes and 20,000 FIT samples",async()=>{
 const url=new URL(process.env.DATABASE_URL??"");assert.equal(url.pathname,"/athlete_os_test");assert.ok(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
 const db=new PrismaClient(),users=[],athletes=[],hashes=[];
 const web=new PrismaClient({datasourceUrl:url.toString().replace("postgres@","athlete_test_web@")});
 const make=async()=>{const u=await db.user.create({data:{email:randomUUID()+"@example.invalid",displayName:"Synthetic V6 fixture",role:"ATHLETE",passwordHash:"fixture",mustChangePassword:false,athleteProfile:{create:{}}},include:{athleteProfile:true}});users.push(u.id);athletes.push(u.athleteProfile.id);await db.garminConnection.create({data:{athleteId:u.athleteProfile.id}});return u;};
 const randomHash=()=>{const h=randomBytes(32).toString("hex");hashes.push(h);return h;};
 try{
  const a=await make(),b=await make(),aid=a.athleteProfile.id,bid=b.athleteProfile.id,h=randomHash(),old=randomHash();
  const record=async(athleteId,dataset,sourceKey,data,extra={})=>db.garminRecord.create({data:{athleteId,dataset,sourceKey,date:day,observedAt:day,sourceHash:h,data,...extra}});
  await record(aid,"activity","demo-run",{averageHR:140,avgPower:180,activeLengths:0,aerobicTrainingEffect:3.2,hrTimeInZone_1:0,fastestSplit_1000:240,endTimeGMT:"2026-12-01 10:00:00",splitSummaries:[{distance:1000,averageSpeed:3.5,secret:"hidden"},{distance:500,averageSpeed:0}],summarizedExerciseSets:[{sets:2,reps:15,duration:90,category:"unknown"}],activityName:"hidden note",futureSecret:"private",startLatitude:123},{duration:3600,distance:10000,groupKey:"running"});
  await record(bid,"activity","demo-run",{averageHR:199},{duration:1});
  await record(aid,"detail","demo-run",{summaryDTO:{lactateThresholdHeartRate:165,averageHR:141,recoveryHeartRate:110},metadataDTO:{hasRunPowerWindData:false}});
  await record(aid,"health","demo-day",{totalSteps:0,averageStressLevel:30,avgWakingRespirationValue:14,bodyBatteryAtWakeTime:81,lowestSpo2:91,bodyBatteryActivityEventList:[{bodyBatteryImpact:-20,durationInMilliseconds:120000,eventStartTimeGmt:"2026-12-01T10:00:00",deviceId:123}],unknown:"hidden"});
  await record(aid,"heart","demo-day",{restingHeartRate:55});
  await record(aid,"sleep","demo-sleep",{sleepStartTimestampGMT:+day,sleepTimeSeconds:24000,sleepQualityTypePK:2,awakeCount:0,sleepNeed:{recommendedBedtimeStartMins:1320,actual:480,baseline:450,deviceId:123},sleepScores:{awakeCount:{qualifierKey:"EXCELLENT"},deepPercentage:{qualifierKey:"GOOD"},lightPercentage:{qualifierKey:"FAIR"},overall:{qualifierKey:"POOR"},remPercentage:{qualifierKey:"FUTURE_PRIVATE_CODE"},restlessness:{qualifierKey:123},stress:{qualifierKey:null},totalDuration:{}}});
  await record(bid,"sleep","other-sleep",{sleepScores:{overall:{qualifierKey:"EXCELLENT"}}});
  await record(aid,"hrv","demo-day",{hrvSummary:{lastNightAvg:52,lastNight5MinHigh:70}});
  await record(aid,"fitness","generic:2026-12-01",{vo2MaxPreciseValue:42.5,vo2MaxValue:42});
  await record(aid,"catalog","running",{parent:"fitness"});
  for(const [dataset,series,key,value] of [["heart","heartRate","demo-day",55],["hrv","hrv","demo-day",52],["sleep","nap","demo-sleep",600],["detail","split","demo-run",300]])await db.garminSample.create({data:{athleteId:aid,dataset,sourceKey:key,series,ordinal:0,occurredAt:day,value,attributes:dataset==="detail"?{averagePower:200,distance:1000,secret:"hidden"}:{secret:"hidden"}}});
  for(const [hash,fetchedAt] of [[old,new Date(+day-1000)],[h,day]]){
   await db.garminFile.create({data:{hash,bytes:Buffer.from("synthetic"),length:9}});
   await db.garminFileLink.create({data:{athleteId:aid,activityId:"demo-run",hash,status:"decoded",parserVersion:"fixture",fetchedAt}});
   await record(aid,"fit","demo-run:"+hash,{}, {date:null});
  }
  await db.garminSample.create({data:{athleteId:aid,dataset:"fit",sourceKey:"demo-run:"+old,series:"recordMesgs",ordinal:0,attributes:{heartRate:255}}});
  for(let offset=0;offset<20000;offset+=1000)await db.garminSample.createMany({data:Array.from({length:1000},(_,i)=>({athleteId:aid,dataset:"fit",sourceKey:"demo-run:"+h,series:"recordMesgs",ordinal:offset+i,occurredAt:new Date(+day+(offset+i)*1000),attributes:{heartRate:130+(offset+i)%20,speed:3.1,power:0,positionLat:123,unknown:"hidden"}}))});
  for(const [series,attributes] of [["lapMesgs",{avgHeartRate:141,sport:"running"}],["setMesgs",{repetitions:10,weight:25,category:["benchPress"],categorySubtype:[4]}],["sessionMesgs",{totalTimerTime:3600,totalDistance:10000,avgHeartRate:140}],["lengthMesgs",{totalStrokes:22,totalTimerTime:30}],["eventMesgs",{event:"timer",eventType:"start"}],["timeInZoneMesgs",{timeInHrZone:[0,120],hrZoneHighBoundary:[100,140]}]])await db.garminSample.create({data:{athleteId:aid,dataset:"fit",sourceKey:"demo-run:"+h,series,ordinal:0,occurredAt:day,attributes}});
  const read=(d,extra={})=>readProvider(web,aid,query(d,extra));
  const activity=(await read("activities"))[0];assert.equal(activity.averageHR,140);assert.equal(activity.avgPower,180);assert.equal(activity.activeLengths,0);assert.equal(activity.aerobicTrainingEffect,3.2);assert.equal(activity.hrTimeInZone_1,0);assert.equal(activity.fastestSplit_1000,240);assert.equal(activity.endTimeGMT,"2026-12-01T10:00:00.000Z");assert.equal(Object.hasOwn(activity,"startLatitude"),false);assert.equal(activity.duration,3600);assert.equal(activity.is_top_level,true);assert.equal(Object.hasOwn(activity,"futureSecret"),false);
  assert.equal((await read("activity_details"))[0].lactateThresholdHeartRate,165);assert.equal((await read("activity_details"))[0]["record.metadataDTO.hasRunPowerWindData"],false);assert.equal((await read("activity_details"))[0].recoveryHeartRate,110);
  assert.equal((await read("daily_health"))[0].totalSteps,0);assert.equal((await read("daily_health"))[0].bodyBatteryAtWakeTime,81);assert.equal((await read("daily_health"))[0].lowestSpo2,91);
  assert.equal((await read("sleep"))[0].sleepStartTimestampGMT,day.toISOString());
  const sleep=(await read("sleep"))[0],qualifiers=registry.sleep.fields.filter(f=>f.id.endsWith(".qualifierKey"));
  assert.equal(qualifiers.length,8);
  assert.deepEqual(qualifiers.map(f=>sleep[f.id]),["EXCELLENT","GOOD","FAIR","POOR",null,null,null,null]);
  assert.ok(!JSON.stringify(sleep).includes("FUTURE_PRIVATE_CODE"));
  const otherSleep=await readProvider(web,bid,query("sleep"));assert.equal(otherSleep.length,1);assert.equal(otherSleep[0]["sleepScores.overall.qualifierKey"],"EXCELLENT");
  assert.equal((await read("sleep")).length,1);
  assert.equal((await read("sleep"))[0].sleepQualityTypePK,"2");assert.equal((await read("sleep"))[0].awakeCount,0);assert.equal((await read("sleep"))[0]["sleepNeed.recommendedBedtimeStartMins"],1320);assert.equal(Object.hasOwn((await read("sleep"))[0],"sleepNeed.deviceId"),false);
  assert.equal((await read("hrv"))[0]["hrvSummary.lastNightAvg"],52);assert.equal((await read("hrv"))[0]["hrvSummary.lastNight5MinHigh"],70);assert.equal((await read("activity_splits"))[0].averagePower,200);assert.deepEqual((await read("activity_split_summaries")).map(r=>r.distance),[1000,500]);assert.equal((await read("activity_split_summaries"))[1].averageSpeed,0);assert.equal((await readProvider(web,bid,query("activity_split_summaries"))).length,0);assert.equal((await read("activity_exercise_summaries"))[0].reps,15);const bb=(await read("body_battery_events"))[0];assert.equal(bb.bodyBatteryImpact,-20);assert.equal(bb.eventStartTimeGmt,"2026-12-01T10:00:00.000Z");assert.equal(Object.hasOwn(bb,"deviceId"),false);assert.equal((await read("sleep"))[0]["sleepNeed.actual"],480);
  assert.ok((await read("fitness")).some(r=>r.generic===42.5));assert.ok((await read("fitness")).some(r=>r.threshold===165));
  assert.equal((await read("heart_summary"))[0].restingHeartRate,55);
  for(const [d,n] of [["heart_samples",55],["hrv_samples",52],["sleep_naps",600],["activity_splits",300]])assert.equal((await read(d))[0].value,n);
  assert.equal((await read("sport_catalog"))[0].key,"running");
  assert.equal((await read("fit_laps"))[0].sport,"running");
  assert.equal((await read("fit_sets"))[0].repetitions,10);
  assert.equal((await read("fit_sessions"))[0].totalTimerTime,3600);assert.equal((await read("fit_lengths"))[0].totalStrokes,22);assert.equal((await read("fit_events"))[0].event,"timer");
  assert.deepEqual((await read("fit_zones")).map(r=>r.timeInHrZone),[0,120]);
  const start=performance.now(),q=query("fit_samples",{fields:["ordinal","heartRate","power"],filters:[{field:"activity_id",op:"eq",value:"demo-run"}]});
  const input=await readProvider(web,aid,q),page=runQuery(q,input);
  const elapsed=performance.now()-start;console.log("PostgreSQL 20,000 FIT sample projection + query ms:",Math.round(elapsed));
  assert.equal(input.length,20000);assert.equal(input[0].heartRate,130);assert.equal(input[0].power,0);assert.equal(Object.hasOwn(input[0],"positionLat"),false);
  assert.equal(page.rows.length,100);assert.equal(runQuery({...q,cursor:page.next_cursor},input).rows[0].ordinal,100);assert.ok(elapsed<3500);
  assert.equal((await readProvider(web,bid,q)).length,0);
  // Exercise every registered FIT source field against PostgreSQL, including indexed arrays.
  const fh=randomHash(),activityId="demo-fit-field-matrix";
  await record(aid,"activity",activityId,{});
  await db.garminFile.create({data:{hash:fh,bytes:Buffer.from("synthetic"),length:9}});
  await db.garminFileLink.create({data:{athleteId:aid,activityId,hash:fh,status:"decoded",parserVersion:"fixture",fetchedAt:day}});
  await record(aid,"fit",activityId+":"+fh,{}, {date:null});
  const bySeries=new Map(),sampleValue=f=>f.type==="timestamp"?day.toISOString():f.type==="string"?"synthetic-code":f.type==="boolean"?true:f.type==="integer"?12:12.25;
  for(const def of Object.values(fitDefinitions)){
   const attributes=bySeries.get(def.series)??{positionLat:123,unknown:"hidden"};
   for(const f of def.fields.filter(f=>!["element_index","zone_index"].includes(f.id)))attributes[f.id]=def.indexed?[sampleValue(f),sampleValue(f)]:sampleValue(f);
   bySeries.set(def.series,attributes);
  }
  for(const [series,attributes] of bySeries)await db.garminSample.create({data:{athleteId:aid,dataset:"fit",sourceKey:activityId+":"+fh,series,ordinal:0,occurredAt:day,attributes}});
  let verifiedFields=0;
  for(const [d,def] of Object.entries(fitDefinitions)){
   const rows=await read(d,{filters:[{field:"activity_id",op:"eq",value:activityId}]});
   assert.equal(rows.length,def.indexed?2:1,d);
   for(const f of def.fields.filter(f=>!["element_index","zone_index"].includes(f.id))){
    for(const row of rows)assert.equal(row[f.id],sampleValue(f),d+"."+f.id);
    verifiedFields++;
   }
   for(const row of rows){assert.equal(Object.hasOwn(row,"positionLat"),false);assert.equal(Object.hasOwn(row,"unknown"),false);}
  }
  console.log("V6 PostgreSQL FIT field matrix:",verifiedFields,"source fields verified");
  await db.bodyAnalysis.create({data:{athleteId:aid,testDate:day,device:"Synthetic",values:{weight:80,mbf:16,notes:"hidden"},createdBy:a.id,updatedBy:a.id}});
  assert.equal((await readManual(web,aid,query("body_composition")))[0].ffm,64);assert.equal((await readManual(web,bid,query("body_composition"))).length,0);
  // Conditional running aliases, canonical precedence and type/null safety.
  const aliasCases=[
   ["alias-run",{avgStrideLength:104,avgVerticalOscillation:8.2,maxDoubleCadence:182},{groupKey:"running"},[104,8.2,182]],
   ["alias-null",{strideLength:null,verticalOscillation:null,maxRunCadence:null,avgStrideLength:105,avgVerticalOscillation:8,maxDoubleCadence:180},{groupKey:"running"},[105,8,180]],
   ["alias-canonical",{strideLength:99,verticalOscillation:0,maxRunCadence:170,avgStrideLength:104,avgVerticalOscillation:8,maxDoubleCadence:182},{groupKey:"running"},[99,0,170]],
   ["alias-bad",{strideLength:"bad",avgStrideLength:104,avgVerticalOscillation:0,maxDoubleCadence:-5},{groupKey:"running"},[null,null,null]],
   ["alias-bike",{avgStrideLength:104,avgVerticalOscillation:8,maxDoubleCadence:182},{groupKey:"cycling"},[null,null,null]],
   ["alias-child",{avgStrideLength:104,avgVerticalOscillation:8,maxDoubleCadence:182},{groupKey:"running",parentId:"demo-run"},[null,null,null]],
   ["alias-unknown",{avgStrideLength:104,avgVerticalOscillation:8,maxDoubleCadence:182},{},[null,null,null]],
   ["alias-types",{avgStrideLength:"104",avgVerticalOscillation:[],maxDoubleCadence:true},{groupKey:"running"},[null,null,null]]
  ];
  for(const [id,data,extra] of aliasCases)await record(aid,"activity",id,data,extra);
  const aliasRows=await read("activities");
  for(const [id,,,expected] of aliasCases){
   const row=aliasRows.find(r=>r.activity_id===id);
   assert.ok(row,id);assert.deepEqual([row.strideLength,row.verticalOscillation,row.maxRunCadence],expected,id);
   for(const raw of ["avgStrideLength","avgVerticalOscillation","maxDoubleCadence","beginTimestamp"])assert.equal(Object.hasOwn(row,raw),false);
  }
  assert.ok(!(await readProvider(web,bid,query("activities"))).some(r=>r.activity_id==="alias-run"));
  // A decoded payload can contain a field omitted from its indexed sample.
  // The local collector must inspect BOTH stores, not assume their shapes match.
  await db.garminRecord.update({where:{athleteId_dataset_sourceKey:{athleteId:aid,dataset:"fit",sourceKey:"demo-run:"+old}},data:{data:{recordMesgs:[{heartRate:255,rawOnlyMetric:17}]}}});
  await record(bid,"fit","demo-b:"+h,{recordMesgs:[{heartRate:120}]},{date:null});
  await db.garminSample.create({data:{athleteId:bid,dataset:"fit",sourceKey:"demo-b:"+h,series:"recordMesgs",ordinal:0,attributes:{heartRate:120}}});
  const auditClient=new pg.Client({connectionString:process.env.DATABASE_URL});await auditClient.connect();
  try{const report=await auditStoredShapes(auditClient,aid);assert.equal(report.complete,true);assert.ok(report.review_required);assert.ok(report.findings.some(f=>f.path.includes("futureSecret")));assert.ok(report.findings.some(f=>f.path.includes("rawOnlyMetric")));assert.ok(!JSON.stringify(report).includes("hidden note"));assert.ok(!JSON.stringify(report).includes(aid));assert.ok(!JSON.stringify(report).includes(bid));assert.ok(report.rows_scanned>=20000);assert.ok(report.fit_sample_coverage_mismatches>0);const clean=await auditStoredShapes(auditClient,bid);assert.equal(clean.complete,true);assert.equal(clean.fit_sample_coverage_mismatches,0);assert.equal(clean.review_required,false);assert.ok(!clean.findings.some(f=>f.path.includes("rawOnlyMetric")));const limited=await auditStoredShapes(auditClient,aid,{maxRows:1});assert.equal(limited.complete,false);}finally{await auditClient.end();}
  const cred={athleteId:aid,name:"fixture",tokenHash:randomBytes(32).toString("hex"),expiresAt:new Date(Date.now()+3600000)};
  await assert.rejects(db.integrationCredential.create({data:{...cred,mode:"live",scopes:[registry.fit_samples.scope]}}));
  await assert.rejects(db.integrationCredential.create({data:{...cred,mode:"live",scopes:[registry.sleep.scope]}}));
  await assert.rejects(db.integrationCredential.create({data:{...cred,mode:"synthetic",scopes:["activities",registry.fit_samples.scope]}}));
  await db.integrationCredential.create({data:{...cred,mode:"synthetic",scopes:[registry.fit_samples.scope]}});
 }finally{
  await web.$disconnect();for(const athleteId of athletes){await db.integrationCredential.deleteMany({where:{athleteId}});await db.bodyAnalysis.deleteMany({where:{athleteId}});await db.garminConnection.deleteMany({where:{athleteId}});await db.athleteProfile.delete({where:{id:athleteId}});}await db.garminFile.deleteMany({where:{hash:{in:hashes}}});await db.user.deleteMany({where:{id:{in:users}}});await db.$disconnect();
 }
});
