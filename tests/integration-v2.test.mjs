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
