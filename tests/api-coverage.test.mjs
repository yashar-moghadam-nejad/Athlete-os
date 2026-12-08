import test from "node:test";
import assert from "node:assert/strict";
import {inventory,validate} from "../scripts/validate-api-coverage.mjs";
test("reviewed inventory matches checked-in contracts",()=>assert.deepEqual(validate(inventory),[]));
test("missing entity and field classifications fail",()=>{const data=structuredClone(inventory);data.models.pop();assert.ok(validate(data).some(x=>x.includes("Prisma model")));const other=structuredClone(inventory);other.models[0].fields.pop();assert.ok(validate(other).some(x=>x.includes("Prisma field")));});
test("missing body field and invalid privacy fail",()=>{const data=structuredClone(inventory);data.registered_body_fields.pop();data.registered_garmin_fields[0].classification="public";assert.ok(validate(data).some(x=>x.includes("body JSON field")));assert.ok(validate(data).some(x=>x.includes("Invalid privacy class")));});
test("missing mapping and reason fail",()=>{const data=structuredClone(inventory);delete data.models[0].fields[0].v5;data.models[0].fields[0].reason="";assert.ok(validate(data).some(x=>x.includes("Missing V5 mapping")));assert.ok(validate(data).some(x=>x.includes("Undocumented decision")));});
test("release gate fails closed on genuine outstanding classifications",()=>assert.ok(validate(inventory,{release:true}).some(x=>x.includes("incomplete")||x.includes("unreviewed fields"))));
 test("missing runtime V2 mapping and scope drift fail",()=>{const data=structuredClone(inventory);data.v2_contract[0].fields.pop();data.v2_contract[1].scope="activities";assert.ok(validate(data).some(x=>x.includes("V2 field/scope inventory drift")));});

import {readFileSync} from "node:fs";
import {sourceShapeContract} from "../src/features/garmin/provider-shape-contract.mjs";
test("roadmap inventory decisions match current ledger and typed contract",()=>{
 const read=name=>JSON.parse(readFileSync(new URL("../docs/integrations/v6/"+name,import.meta.url),"utf8"));
 const ledger=read("observed-shape-review.json"),review=read("INVENTORY-DECISIONS-1.5.json");
 const key=e=>JSON.stringify([e.dataset,e.path]);
 const decisions=new Map(review.entries.map(e=>[key(e),e]));
 const contract=new Map(sourceShapeContract.map(([d,p,t,s,r,m])=>[key({dataset:d,path:p}),{status:s,mappings:m}]));
 assert.equal(decisions.size,ledger.entries.length);
 assert.equal(review.archive_differences.length,28);
 for(const e of ledger.entries){
  const d=decisions.get(key(e)),c=contract.get(key(e));
  assert.ok(d&&c);assert.equal(d.runtime_status,e.status);assert.equal(c.status,e.status);assert.deepEqual(c.mappings,e.mappings);assert.deepEqual(d.mappings,e.mappings);
  if(e.status==="pending"||e.status==="excluded")assert.equal(e.mappings.length,0);
 }
 assert.equal(review.current_contract_git_blob,inventory.provider_shape_contract.contract_git_blob);
});
