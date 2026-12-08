import test from "node:test";
import assert from "node:assert/strict";
import {scanShape,shapeSummary} from "../src/features/garmin/provider-shape.mjs";
import {sourceShapeContract} from "../src/features/garmin/provider-shape-contract.mjs";
import {inventory} from "../scripts/validate-api-coverage.mjs";
import {profileInventory} from "../scripts/validate-v2-coverage.mjs";
import {registry} from "../src/features/integration/v2/registry.ts";
test("reviewed JSON paths and every standard FIT field are classified; mapped targets exist",()=>{
 const index=new Map(sourceShapeContract.map(([d,p,k,s,r,m])=>[JSON.stringify([d,...p]),{k,s,r,m}]));
 assert.equal(index.size,sourceShapeContract.length);
 for(const m of profileInventory.messages)for(const f of m.fields){
  const entry=index.get(JSON.stringify(["fit",m.series,null,f.field,...(f.array?[null]:[])]));
  assert.ok(entry,m.series+"."+f.field);assert.equal(entry.s,f.status);assert.deepEqual(entry.m,f.v2?[f.v2]:[]);
 }
 for(const f of inventory.registered_body_fields)assert.equal(index.get(JSON.stringify(["body",f.field])).s,f.status);
 for(const [d,p,k,s,r,m] of sourceShapeContract){assert.ok(k.length&&r&&["structural","excluded","projection-only","exposed","pending"].includes(s));for(const x of m)assert.ok(registry[x.dataset]?.fields.some(f=>f.id===x.field),d+"."+p.join("."));}
});
test("unknown nested keys, new array element shapes, and type drift detected without value disclosure",()=>{
 const secret="SENSITIVE_FIXTURE_VALUE";
 const result=scanShape("health",{calendarDate:"2026-12-01",totalSteps:0,userProfileId:secret,future:{nested:[{newMetric:secret}]},averageHeartRate:"invalid"});
 assert.deepEqual(shapeSummary(result),{unreviewed_paths:4,type_drift_paths:1,truncated:false});
 assert.ok(!JSON.stringify(result).includes(secret));assert.ok(!JSON.stringify(result).includes("invalid"));
 assert.ok(result.findings.some(f=>JSON.stringify(f.path)===JSON.stringify(["future","nested",null,"newMetric"])));
});
test("known FIT field types, privacy exclusions and developer drift",()=>{
 const result=scanShape("fit",{recordMesgs:[{heartRate:130,positionLat:123,timestamp:"2026-12-01T00:00:00Z",futureDeveloper:5},{heartRate:null}],timeInZoneMesgs:[{timeInHrZone:[0,1]}]});
 assert.equal(shapeSummary(result).unreviewed_paths,1);
 assert.equal(shapeSummary(result).type_drift_paths,0);
 assert.ok(result.findings.some(f=>f.path.at(-1)==="positionLat"&&f.statuses.includes("excluded")));
 assert.ok(scanShape("health",{x:[1,2,3]},{maxNodes:2}).truncated);
 assert.ok(scanShape("health",{x:1,y:2},{maxPaths:1}).truncated);
});

test("missing local audit evidence cannot be bypassed by relabeling status",async()=>{
 const {validateV2}=await import("../scripts/validate-v2-coverage.mjs");const d=structuredClone(inventory);d.status="complete";d.unresolved=[];d.provider_shape_contract.actual_stored_data_review="complete";assert.ok(validateV2(d,{release:true}).some(x=>x.includes("audit evidence missing or stale")));
});

test("portable collection is classified without copying values; FIT coverage mismatch remains a blocker",async()=>{
 const {classifyCollectedShapes}=await import("../src/features/garmin/provider-shape.mjs");
 const report=classifyCollectedShapes({version:1,audited_at:"2026-12-01T00:00:00Z",complete:true,rows_scanned:10,fit_sample_coverage_mismatches:1,findings:[{dataset:"health",path:["totalSteps"],types:["number"],occurrences:1,value:"PRIVATE_FIXTURE"}]});
 assert.ok(report.review_required);assert.equal(report.summary.unreviewed_paths,0);assert.ok(!JSON.stringify(report).includes("PRIVATE_FIXTURE"));
 assert.throws(()=>classifyCollectedShapes({version:1,complete:true,rows_scanned:1,findings:[]}));
});

import {unknownSleepQualifierCount} from "../src/features/garmin/sleep-qualifiers.mjs";
test("sleep qualifier drift detection counts only invalid present values",()=>{
 assert.equal(unknownSleepQualifierCount({sleepScores:{overall:{qualifierKey:"GOOD"},stress:{qualifierKey:null}}}),0);
 assert.equal(unknownSleepQualifierCount({sleepScores:{overall:{qualifierKey:"FUTURE_PRIVATE_CODE"},stress:{qualifierKey:2},totalDuration:{qualifierKey:["GOOD"]}}}),3);
 assert.equal(unknownSleepQualifierCount(null),0);
});
