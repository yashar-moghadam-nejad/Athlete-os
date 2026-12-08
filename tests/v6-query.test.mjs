import test from "node:test";
import assert from "node:assert/strict";
import {registry,datasetNames,permitted,describe} from "../src/features/integration/v2/registry.ts";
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

test("sleep qualifier exact closed enums, nulls, query operations and scope",()=>{
 const fields=registry.sleep.fields.filter(f=>f.id.endsWith(".qualifierKey"));
 assert.equal(fields.length,8);
 const codes=["EXCELLENT","GOOD","FAIR","POOR"];
 const base={dataset:"sleep",start_date:"2026-12-01",end_date:"2026-12-01",limit:100};
 for(const f of fields){
  assert.equal(f.type,"enum");assert.equal(f.unit,null);assert.equal(f.nullable,true);assert.deepEqual(f.choices,codes);
  const described=describe("sleep").fields.find(x=>x.id===f.id);
  assert.deepEqual(described.choices,codes);assert.deepEqual(described.filter_ops,["eq","ne"]);assert.deepEqual(described.aggregation_ops,["count"]);
  for(const code of codes){assert.equal(project("sleep",{[f.id]:code})[f.id],code);assert.ok(querySchema.safeParse({...base,filters:[{field:f.id,op:"eq",value:code}]}).success);}
  for(const bad of ["FUTURE_PRIVATE_CODE","good"," GOOD ",0,true,{},["GOOD"],null,undefined])assert.equal(project("sleep",{[f.id]:bad})[f.id],null);
  for(const op of ["lt","gt","lte","gte"])assert.equal(querySchema.safeParse({...base,filters:[{field:f.id,op,value:"GOOD"}]}).success,false);
  assert.equal(querySchema.safeParse({...base,filters:[{field:f.id,op:"eq",value:"FUTURE_PRIVATE_CODE"}]}).success,false);
  for(const op of ["sum","avg","min","max"])assert.equal(querySchema.safeParse({...base,aggregations:[{field:f.id,op}]}).success,false);
  const rows=["GOOD","POOR","FUTURE_PRIVATE_CODE",null].map(value=>project("sleep",{date:"2026-12-01",[f.id]:value}));
  const q=querySchema.parse({...base,group_by:[f.id],aggregations:[{op:"count",field:f.id}]});
  const result=runQuery(q,rows);assert.equal(result.rows.find(r=>r[f.id]==="GOOD")["count_"+f.id],1);assert.equal(result.rows.find(r=>r[f.id]===null)["count_"+f.id],0);
  assert.equal(runQuery(querySchema.parse({...base,fields:[f.id],filters:[{field:f.id,op:"eq",value:"GOOD"}]}),rows).rows.length,1);
 }
 assert.equal(permitted({mode:"live",scopes:[registry.sleep.scope]},"sleep"),false);
 assert.equal(permitted({mode:"synthetic",scopes:[registry.sleep.scope]},"sleep"),true);
});
