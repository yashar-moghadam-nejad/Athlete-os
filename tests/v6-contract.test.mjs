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
