import test from "node:test";
import assert from "node:assert/strict";
import {recordInput,seriesInput} from "../src/features/integration/v2/contract.ts";
import {activityKey,cursorPosition,nextCursor,queryIdentity,seal} from "../src/features/integration/v2/cursors.ts";
import {byteBudgetRows,page,aggregates,plannedFields} from "../src/features/integration/v2/pages.ts";
import {recordFields} from "../src/features/integration/v2/fields.ts";
import {fitSeries} from "../src/features/integration/v2/series-fields.ts";

const base={dataset:"activity",start_date:"2026-01-01",end_date:"2026-01-03"};
const fixture=(key,values)=>({position:{date:"2026-01-01",key},values});

test("strict typed V2 query and series allowlists",()=>{
 assert.ok(recordInput.safeParse({...base,fields:["date","distance"]}).success);
 for(const fields of [["data"],["positionLat"],["activity_type","activity_type"],["constructor"]]) {
  assert.equal(recordInput.safeParse({...base,fields}).success,false);
 }
 for(const change of [{athleteId:"outside"},{end_date:"2026-02-31"},{end_date:"2026-04-01"},{limit:101},
  {filters:[{field:"activity_type",op:"gt",value:"cycling"}]},{aggregations:[{field:"activity_type",op:"sum"}]},
  {filters:[{field:"distance",op:"eq",value:"1"}]}]) {
  assert.equal(recordInput.safeParse({...base,fields:["date"],...change}).success,false);
 }
 assert.equal(seriesInput.safeParse({dataset:"fit",series:"233",fields:["1"]}).success,false);
 assert.equal(seriesInput.safeParse({dataset:"fit",series:"recordMesgs",fields:["positionLat"],file_ref:"a".repeat(90)}).success,false);
});

test("candidate pagination reports scanned rows, missing, null and zero",()=>{
 const fields=recordFields.activity.filter(field=>field.name==="distance");
 const data=[fixture("1",{distance:null}),fixture("2",{distance:0}),fixture("3",{}),fixture("4",{distance:25})];
 const result=page(data,fields,3);
 assert.deepEqual(result.rows.map(row=>[row.values,row.missing]),[
  [{distance:null},[]],[{distance:0},[]],[{},["distance"]],
 ]);
 assert.equal(result.partial,true);
 assert.equal(result.position.key,"3");
 const filtered=page(data,fields,2,{filters:[{field:"distance",op:"gt",value:0}]});
 assert.deepEqual(filtered.rows,[]);
 assert.equal(filtered.partial,true);
 assert.equal(filtered.position.key,"2");
});

test("summary counts and statistics preserve zero without density truncation",()=>{
 const query=recordInput.parse({...base,aggregations:[{op:"count"},{op:"count",field:"distance"},{op:"avg",field:"distance"}]});
 const fields=plannedFields(recordFields.activity,query);
 const result=aggregates([fixture("1",{distance:0}),fixture("2",{distance:null}),fixture("3",{})],fields,query);
 assert.deepEqual(result.values,{count:3,count_distance:1,avg_distance:0});
 assert.throws(()=>aggregates(Array(1025).fill(fixture("1",{distance:0})),fields,query),{code:"range_too_dense"});
 assert.ok(byteBudgetRows(fitSeries.timeInZoneMesgs,1000)<64);
});

test("opaque values bind position to query and entity to athlete",()=>{
 process.env.AUTH_SECRET="synthetic-secret-only-for-unit-testing";
 const identity=queryIdentity(recordInput.parse({...base,fields:["distance"]}),"query");
 const token=nextCursor("athlete-a",identity,{date:"2026-01-01",key:"local-record"});
 assert.deepEqual(cursorPosition("athlete-a",identity,token),{date:"2026-01-01",key:"local-record"});
 assert.throws(()=>cursorPosition("athlete-b",identity,token),{code:"invalid_query"});
 assert.throws(()=>cursorPosition("athlete-a",identity+"x",token),{code:"invalid_query"});
 const activity=seal("athlete-a","activity","12345");
 assert.equal(activityKey("athlete-a",activity),"12345");
 assert.throws(()=>activityKey("athlete-b",activity),{code:"invalid_query"});
});

test("standard FIT attributes retain indexed multiple sessions; sensitive fields stay out",async()=>{
 const {Encoder,Profile}=await import("@garmin/fitsdk");
 const {decodeFit,sampleRows}=await import("../src/features/garmin/adapters.mjs");
 const encoder=new Encoder();
 const timestamp=new Date("2026-01-02T10:00:00Z");
 encoder.onMesg(Profile.MesgNum.FILE_ID,{type:"activity",manufacturer:"development",timeCreated:timestamp});
 encoder.onMesg(Profile.MesgNum.SESSION,{timestamp,sport:"swimming",firstLapIndex:0,numLaps:1,totalTimerTime:300});
 encoder.onMesg(Profile.MesgNum.SESSION,{timestamp,sport:"cycling",firstLapIndex:1,numLaps:2,totalTimerTime:900});
 encoder.onMesg(Profile.MesgNum.RECORD,{timestamp,heartRate:0,power:200,positionLat:100,positionLong:200});
 const decoded=decodeFit(encoder.close());
 const stored=sampleRows("fit",decoded);
 const sessions=stored.filter(row=>row.series==="sessionMesgs");
 assert.deepEqual(sessions.map(({ordinal,value,attributes})=>[ordinal,value,attributes.sport,attributes.firstLapIndex]),[
  [0,null,"swimming",0],[1,null,"cycling",1],
 ]);
 const [{attributes}]=stored.filter(row=>row.series==="recordMesgs");
 assert.equal(attributes.positionLat,100);
 const selections=fitSeries.recordMesgs.filter(field=>["heartRate","power"].includes(field.name));
 const output=page([{position:{ordinal:0},values:attributes}],selections,1);
 assert.deepEqual(output.rows[0],{ordinal:0,values:{heartRate:0,power:200},missing:[]});
 assert.ok(fitSeries.timeInZoneMesgs.some(field=>field.name==="timeInHrZone"&&field.unit==="s"));
 assert.ok(!Object.hasOwn(fitSeries,"gpsMetadataMesgs"));
 assert.ok(!Object.hasOwn(fitSeries,"534"));
});

test("sleep context keeps partial-day sleep recommendations and sparse nap ordinals",async()=>{
 const {sleepContext}=await import("../src/features/garmin/sleep-context.mjs");
 const {sampleRows,normalize}=await import("../src/features/garmin/adapters.mjs");
 const day="2026-03-01";
 const payload={id:null,sleepTimeSeconds:null,napTimeSeconds:1200,
  sleepNeed:{baseline:450,actual:480,userProfilePk:123,feedback:"private"},
  nextSleepNeed:{actual:510,calendarDate:"2026-03-02",deviceId:123},
  sleepAlignment:{lastSleepMidpointMins:-10},
  dailyNapDTOS:[null,{napTimeSec:1200,napSource:0,calendarDate:day,deviceId:123}],
 };
 assert.deepEqual(normalize("sleep","history",{day},payload),[]);
 const result=sleepContext(day,payload);
 assert.deepEqual(result.data.sleepNeed,{baseline:450,actual:480});
 assert.deepEqual(result.data.nextSleepNeed,{calendarDate:"2026-03-02",actual:510});
 assert.equal(result.data.sleepAlignment.lastSleepMidpointMins,-10);
 assert.equal(result.data.napCount,1);
 assert.deepEqual(sampleRows("sleep_context",result.data).map(r=>[r.ordinal,r.value,r.attributes]),[
  [1,1200,{napTimeSec:1200,napSource:0}],
 ]);
 assert.equal(sleepContext(day,{calendarDate:"2026-03-03",napTimeSeconds:300}),null);
 assert.equal(sleepContext(day,{nextSleepNeed:{calendarDate:day,actual:510}}),null);
 assert.deepEqual(sleepContext(day,{napTimeSeconds:0}).data,{napTimeSeconds:0});
 assert.deepEqual(sleepContext(day,{dailyNapDTOS:Array(65).fill({napTimeSec:13})}).data,{napDetailOverBudget:true});
});
