import test from "node:test";
import assert from "node:assert/strict";
import { bodyDictionary, bodyScope, bodyValueKeys, projectBodyValues } from "../src/features/integration/v2/body-projection.ts";
import { allFields } from "../src/features/body/fields.ts";
import { readFileSync } from "node:fs";
const inventory=JSON.parse(readFileSync(new URL("../docs/integrations/v6/domain-inventory.json",import.meta.url)));
test("every approved structured body field has a reviewed projection, no text fields leak",()=>{
 const expected=inventory.registered_body_fields.filter(f=>["number","select","date"].includes(f.type)&&f.v2.some(m=>m.dataset==="body_composition"&&m.field===f.field));
 assert.deepEqual([...bodyValueKeys].sort(),expected.map(f=>f.field).sort());
 assert.equal(new Set(bodyDictionary.map(f=>f.id)).size,bodyDictionary.length);
 assert.equal(bodyDictionary.length,expected.length+1);
 for(const f of expected){
  const entry=bodyDictionary.find(d=>d.id===f.field);
  assert.equal(entry.unit,f.unit);
  assert.ok(entry.nullable);
  assert.ok(allFields.some(s=>s.key===f.field));
 }
 assert.equal(bodyScope,"v2:body_composition:read");
});
test("projection preserves zero, negatives and precision; missing or invalid values are null",()=>{
 const row=projectBodyValues({weight:110.125,mbf:25.5,score:0,mbfControl:-3.25,age:22.5,gender:"invalid",prevDate:"2026-02-30",tbw:"61",smm:Infinity},["weight","ffm","score","mbfControl","age","gender","prevDate","tbw","smm","bmr"]);
 assert.deepEqual({...row},{weight:110.125,ffm:84.625,score:0,mbfControl:-3.25,age:null,gender:null,prevDate:null,tbw:null,smm:null,bmr:null});
 assert.equal(projectBodyValues({prevDate:"2024-02-29",fasted:"Yes"},["prevDate","fasted"]).prevDate,"2024-02-29");
 assert.equal(projectBodyValues({weight:20,mbf:30},["ffm"]).ffm,null);
 assert.equal(projectBodyValues({weight:20,mbf:-1},["ffm"]).ffm,null);
 assert.equal(projectBodyValues({},["ffm"]).ffm,null);
});
test("unknown, duplicate, raw and free text fields are denied; inherited values are ignored",()=>{
 for(const id of ["personName","reportId","deviceUnit","notes","clinic","values","weight.nested","__proto__","constructor","futureField"]) assert.throws(()=>projectBodyValues({},[id]));
 assert.throws(()=>projectBodyValues({},["weight","weight"]));
 assert.throws(()=>projectBodyValues({},[]));
 assert.throws(()=>projectBodyValues({},bodyValueKeys.slice(0,33)));
 assert.equal(projectBodyValues(Object.create({weight:123}),["weight"]).weight,null);
 assert.deepEqual({...projectBodyValues({weight:0,notes:"PRIVATE FIXTURE",extra:123},["weight"])},{weight:0});
});
