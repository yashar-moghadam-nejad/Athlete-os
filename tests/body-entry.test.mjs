import test from "node:test";
import assert from "node:assert/strict";
import {validateBody} from "../src/features/body/entry-validation.ts";
import {allFields,frequencies} from "../src/features/body/fields.ts";
const now="2026-12-06";
const form=(data={})=>{const f=new FormData();for(const [k,v] of Object.entries({calendar:"gregorian",testDate:now,device:"Synthetic BIA",weight:"80",...data}))f.set(k,v);return f;};
test("only date, device and weight required; blank is missing and zero is preserved",()=>{
 const r=validateBody(form({smm:"",mbf:"0"}),now);
 assert.deepEqual(r.errors,{});assert.deepEqual(r.values,{weight:80,mbf:0});
 assert.deepEqual(Object.keys(validateBody(form({device:"",weight:"",testDate:""}),now).errors).sort(),["device","testDate","weight"]);
});
test("Persian digits, dates, signed legacy fields and extended impedance",()=>{
 const r=validateBody(form({calendar:"persian",testDate:"۱۴۰۵/۰۹/۱۵",testTime:"۱۶:۴۷",weight:"۸۰٫۵",mbfControl:"−۵",imp_ra_1000:"۱۲۵",slm_laStatus:"Well"}),now);
 assert.deepEqual(r.errors,{});assert.equal(r.date,now);assert.equal(r.time,"16:47:00");assert.equal(r.values.weight,80.5);assert.equal(r.values.mbfControl,-5);assert.equal(r.values.imp_ra_1000,125);
});
test("specific errors for dates, ranges, choices and numeric limits",()=>{
 const r=validateBody(form({testDate:"2026-12-07",testTime:"25:00",pbf:"101",slm_laMin:"4",slm_laMax:"3",gender:"unknown",prevDate:"2027-01-01",age:"22.5",smm:"abc"}),now);
 assert.deepEqual(Object.keys(r.errors).sort(),["testDate","testTime","pbf","slm_laMax","gender","prevDate","age","smm"].sort());
});
test("registry keys unique and every supported frequency retained",()=>{
 assert.equal(new Set(allFields.map(f=>f.key)).size,allFields.length);
 for(const f of frequencies)assert.ok(allFields.some(field=>field.key==="imp_ra_"+f));
});
