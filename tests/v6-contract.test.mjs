import test from "node:test";
import assert from "node:assert/strict";
import {inventory} from "../scripts/validate-api-coverage.mjs";
import {profileInventory,openapi,validateV2} from "../scripts/validate-v2-coverage.mjs";
test("runtime, SDK inventory, versioned scopes and OpenAPI agree",()=>assert.deepEqual(validateV2(inventory),[]));
test("missing profile field, changed SDK field unit and OpenAPI drift fail closed",()=>{
 const profile=structuredClone(profileInventory);profile.messages[0].fields.pop();assert.ok(validateV2(inventory,{profile}).some(x=>x.includes("FIT profile field")));
 const changed=structuredClone(profileInventory);changed.messages[0].fields[0].units="incorrect";assert.ok(validateV2(inventory,{profile:changed}).some(x=>x.includes("FIT profile field")));
 const spec=structuredClone(openapi);spec.components.schemas.Dataset.enum.pop();assert.ok(validateV2(inventory,{spec}).some(x=>x.includes("OpenAPI")));
});
test("release gate does not pass merely by relabeling status",()=>{
 const changed=structuredClone(inventory);changed.status="complete";changed.unresolved=[];
 const profile=structuredClone(profileInventory);const f=profile.messages.flatMap(m=>m.fields).find(f=>f.status==="projection-only");f.status="pending";delete f.v2;
 assert.ok(validateV2(changed,{release:true,profile}).some(x=>x.includes("unreviewed fields")));
});

test("OpenAPI sleep qualifier filters and aggregation operations match the closed vocabulary",()=>{
 const rule=openapi.components.schemas.Query.allOf.find(r=>r.if.properties.dataset.const==="sleep").then.properties;
 const fields=["sleepScores.awakeCount.qualifierKey","sleepScores.deepPercentage.qualifierKey","sleepScores.lightPercentage.qualifierKey","sleepScores.overall.qualifierKey","sleepScores.remPercentage.qualifierKey","sleepScores.restlessness.qualifierKey","sleepScores.stress.qualifierKey","sleepScores.totalDuration.qualifierKey"];
 for(const id of fields){
  assert.ok(rule.fields.items.enum.includes(id));
  assert.ok(rule.group_by.items.enum.includes(id));
  const f=rule.filters.items.allOf.find(x=>x.if.properties.field.const===id);
  assert.deepEqual(f.then.properties.value.enum,["EXCELLENT","GOOD","FAIR","POOR"]);assert.deepEqual(f.then.properties.op.enum,["eq","ne"]);
  const a=rule.aggregations.items.allOf.find(x=>x.if.properties.field.const===id);
  assert.equal(a.then.properties.op.const,"count");
 }
});
