import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { Prisma } from "@prisma/client";
import { allFields } from "../src/features/body/fields.ts";
import * as metrics from "../src/features/garmin/metrics.ts";
import { registry } from "../src/features/integration/registry.ts";
const root = new URL("../", import.meta.url);
const read = path => readFileSync(new URL(path, root));
const json = path => JSON.parse(read(path));
export const inventory = json("docs/integrations/v6/domain-inventory.json");
const same = (a,b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
export function validate(data, {release=false}={}) {
 const failures=[];
 const check=(ok,message)=>{if(!ok)failures.push(message);};
 const models=Prisma.dmmf.datamodel.models;
 check(same(data.models.map(m=>m.name),models.map(m=>m.name)),"Unclassified or removed Prisma model");
 for(const model of models){
  const entry=data.models.find(m=>m.name===model.name);
  check(entry && same(entry.fields.map(f=>f.field),model.fields.map(f=>f.name)),"Unclassified or removed Prisma field: "+model.name);
 }
 check(same(data.registered_body_fields.map(f=>f.field),allFields.map(f=>f.key)),"Unclassified or removed body JSON field");
 for(const name of ["health","sleep","hrv","fitness","activity"]){
  check(same(data.registered_garmin_fields.filter(f=>f.dataset===name).map(f=>f.field),Object.keys(metrics[name])),"Garmin metric registry drift: "+name);
 }
 const entries=[...data.models.flatMap(m=>m.fields),...data.registered_body_fields,...data.registered_garmin_fields,...data.calculated];
 for(const f of entries){
  check(["athlete","sensitive","infrastructure"].includes(f.classification),"Invalid privacy class: "+f.field);
  check(["pending","excluded","projection-only"].includes(f.status),"Invalid exposure status: "+f.field);
  check(typeof f.reason==="string"&&f.reason.trim().length>0,"Undocumented decision: "+f.field);
  check(typeof f.source==="string"&&f.source.length>0,"Missing source: "+f.field);
  check(Object.hasOwn(f,"v5"),"Missing V5 mapping: "+f.field);
 }
 const spec=json("docs/integrations/openapi-v1.json").components.schemas;
 check(same(data.v5_contract.map(d=>d.dataset),Object.keys(registry)),"V5 dataset inventory drift");
 check(same(spec.Dataset.enum,Object.keys(registry)),"V5 OpenAPI dataset drift");
 for(const [name,def] of Object.entries(registry)){
  const fields=def.fields.map(f=>f.name);
  const recorded=data.v5_contract.find(d=>d.dataset===name);
  const rule=spec.Query.allOf.find(r=>r.if.properties.dataset.const===name)?.then.properties;
  check(recorded && same(recorded.fields,fields),"V5 field inventory drift: "+name);
  check(rule && same(rule.fields.items.enum,fields) && same(rule.group_by.items.enum,fields) && same(rule.filters.items.properties.field.enum,fields) && same(rule.aggregations.items.properties.field.enum,fields),"V5 OpenAPI field drift: "+name);
 }
 for(const item of data.reviewed_source_blobs){
  const bytes=read(item.path);
  const hash=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
  check(hash===item.git_blob_sha,"Reviewed source changed; re-audit: "+item.path);
 }
 if(release){
  check(data.status==="complete","V6 inventory is incomplete");
  check(!entries.some(f=>f.status==="pending"),"V6 has pending eligible projections");
  failures.push("V6 runtime projection / authorization / OpenAPI verification not implemented");
 }
 return failures;
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
 const failures=validate(inventory,{release:process.argv.includes("--release")});
 for(const failure of failures) console.error(failure);
 if(failures.length)process.exitCode=1;
 else console.log("API inventory drift check passed (not V6 release acceptance)");
}
