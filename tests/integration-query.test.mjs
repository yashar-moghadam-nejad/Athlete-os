import test from "node:test";
import assert from "node:assert/strict";
import {querySchema,runQuery} from "../src/features/integration/query.ts";
import {synthetic} from "../src/features/integration/synthetic.ts";
const base={dataset:"activities",start_date:"2026-12-01",end_date:"2026-12-06"};
const run=(q={})=>runQuery(querySchema.parse({...base,...q}),synthetic.activities);
test("matches installed synthetic MCP aggregate contract, aggregate before limit",()=>{
 const r=run({aggregations:[{op:"count"},{op:"sum",field:"distance_km"}],group_by:["sport"],limit:2});
 assert.equal(r.matched,7);assert.equal(r.total_results,4);assert.equal(r.truncated,true);
 assert.deepEqual(r.rows,[{sport:"running",count:3,sum_distance_km:24},{sport:"swimming",count:2,sum_distance_km:2.8}]);
});
test("nulls, counts and empty groups",()=>{
 const a=run({filters:[{field:"sport",op:"eq",value:"strength"}],aggregations:[{op:"count"},{op:"count",field:"distance_km"},{op:"sum",field:"distance_km"}]});
 assert.deepEqual(a.rows,[{count:1,count_distance_km:0,sum_distance_km:null}]);
 assert.equal(run({filters:[{field:"distance_km",op:"ne",value:0}]}).matched,6);
 const q={filters:[{field:"sport",op:"eq",value:"missing"}],aggregations:[{op:"count"},{op:"avg",field:"distance_km"}]};
 assert.deepEqual(run(q).rows,[{count:0,avg_distance_km:null}]);assert.deepEqual(run({...q,group_by:["sport"]}).rows,[]);
});
test("strict query validation, date bounds, injection and types",()=>{
 const bad=[{dataset:"__proto__"},{dataset:"users"},{athleteId:"other"},{fields:["gps"]},{fields:["sport","sport"]},{fields:["date"],aggregations:[{op:"count"}]},
 {filters:[{field:"sport",op:"gt",value:"running"}]},{filters:[{field:"distance_km",op:"eq",value:"1 OR 1=1"}]},
 {filters:[{field:"sport",op:"eq",value:4}]},{filters:[{field:"date",op:"eq",value:"2026-02-31"}]},
 {start_date:"2026-02-30"},{end_date:"2027-03-01"},{limit:51},{limit:0},{group_by:["date"]},
 {aggregations:[{op:"sum",field:"sport"}]},{aggregations:[{op:"count"},{op:"count"}]},
 {aggregations:[{op:"count",field:"raw"}]},{filters:Array.from({length:9},()=>({field:"sport",op:"eq",value:"running"}))}];
 for(const item of bad)assert.equal(querySchema.safeParse({...base,...item}).success,false,JSON.stringify(item));
 assert.equal(querySchema.safeParse({...base,start_date:"2026-01-01",end_date:"2026-03-31"}).success,true);
 assert.equal(querySchema.safeParse({...base,start_date:"2026-01-01",end_date:"2026-04-01"}).success,false);
});
test("projection, stable order, coverage and zero preservation",()=>{
 const r=run({fields:["id","distance_km"]});assert.equal(r.rows[3].id,"demo-run-2");assert.equal(r.rows[4].distance_km,null);
 assert.equal(r.coverage.non_null_by_field.avg_hr_bpm,6);assert.equal(r.coverage.matched_dates,6);
 const q=querySchema.parse({...base,aggregations:[{op:"avg",field:"distance_km"}]});
 assert.deepEqual(runQuery(q,[{date:"2026-12-01",distance_km:0},{date:"2026-12-02",distance_km:null}]).rows,[{avg_distance_km:0}]);
});

test("V2 reviewed source inventory and field decisions match the coverage baseline", async()=>{
 const {verifyCoverage}=await import("../scripts/integration-v2-coverage.mjs");
 verifyCoverage();
});

await import("./integration-v2.test.mjs");
