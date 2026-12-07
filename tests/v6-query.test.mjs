import test from "node:test";
import assert from "node:assert/strict";
import {registry,datasetNames,permitted} from "../src/features/integration/v2/registry.ts";
import {querySchema,runQuery,project} from "../src/features/integration/v2/query.ts";
import {syntheticRows} from "../src/features/integration/v2/source.ts";
const base={dataset:"fit_samples",start_date:"2026-12-01",end_date:"2026-12-01",fields:["ordinal","heartRate"],limit:100};
test("every registered dataset has a typed synthetic runtime projection",()=>{
 for(const d of datasetNames){const rows=syntheticRows(d);assert.ok(rows.length);assert.equal(new Set(registry[d].fields.map(f=>f.id)).size,registry[d].fields.length);for(const r of rows.slice(0,3))assert.deepEqual(Object.keys(r).sort(),registry[d].fields.map(f=>f.id).sort());}
});
test("version scopes never grant cross-version or live provider access",()=>{
 for(const d of datasetNames){assert.equal(permitted({mode:"synthetic",scopes:[d]},d),false);assert.equal(permitted({mode:"synthetic",scopes:[registry[d].scope]},d),true);assert.equal(permitted({mode:"live",scopes:[registry[d].scope]},d),!registry[d].provider);}
});
test("query is strict, denies unknown fields and preserves zero/null",()=>{
 for(const bad of [{fields:["positionLat"]},{fields:["__proto__"]},{end_date:"2027-01-01",start_date:"2026-01-01"},{limit:101},{athleteId:"another"}])assert.equal(querySchema.safeParse({...base,...bad}).success,false);
 const row=project("fit_samples",{ordinal:0,heartRate:null,positionLat:42});assert.equal(row.ordinal,0);assert.equal(row.heartRate,null);assert.equal(Object.hasOwn(row,"positionLat"),false);
});
test("20,000 synthetic FIT samples: bounded query, deterministic pagination, aggregation",()=>{
 const start=performance.now(),input=syntheticRows("fit_samples"),q=querySchema.parse(base),first=runQuery(q,input);
 assert.equal(first.total_results,20000);assert.equal(first.rows[0].ordinal,0);assert.equal(first.rows[99].ordinal,99);
 const next=runQuery({...q,cursor:first.next_cursor},input);assert.equal(next.rows[0].ordinal,100);
 assert.throws(()=>runQuery({...q,fields:["ordinal"],cursor:first.next_cursor},input),/invalid_cursor/);
 assert.equal(runQuery(querySchema.parse({...base,fields:undefined,aggregations:[{op:"count"}]}),input).rows[0].count,20000);
 const elapsed=performance.now()-start;console.log("Synthetic in-memory FIT benchmark ms:",Math.round(elapsed));assert.ok(elapsed<10000);
});
