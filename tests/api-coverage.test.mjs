import test from "node:test";
import assert from "node:assert/strict";
import {inventory,validate} from "../scripts/validate-api-coverage.mjs";
test("reviewed inventory matches checked-in contracts",()=>assert.deepEqual(validate(inventory),[]));
test("missing entity and field classifications fail",()=>{const data=structuredClone(inventory);data.models.pop();assert.ok(validate(data).some(x=>x.includes("Prisma model")));const other=structuredClone(inventory);other.models[0].fields.pop();assert.ok(validate(other).some(x=>x.includes("Prisma field")));});
test("missing body field and invalid privacy fail",()=>{const data=structuredClone(inventory);data.registered_body_fields.pop();data.registered_garmin_fields[0].classification="public";assert.ok(validate(data).some(x=>x.includes("body JSON field")));assert.ok(validate(data).some(x=>x.includes("Invalid privacy class")));});
test("missing mapping and reason fail",()=>{const data=structuredClone(inventory);delete data.models[0].fields[0].v5;data.models[0].fields[0].reason="";assert.ok(validate(data).some(x=>x.includes("Missing V5 mapping")));assert.ok(validate(data).some(x=>x.includes("Undocumented decision")));});
test("release gate fails closed",()=>assert.ok(validate(inventory,{release:true}).some(x=>x.includes("runtime projection"))));
