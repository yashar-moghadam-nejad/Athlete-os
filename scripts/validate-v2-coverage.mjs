import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {sourceShapeContract} from "../src/features/garmin/provider-shape-contract.mjs";
import {Profile} from "@garmin/fitsdk";
import {registry,datasetNames,permitted} from "../src/features/integration/v2/registry.ts";
import {fitDefinitions} from "../src/features/integration/v2/fit-contract.ts";
import {syntheticRows} from "../src/features/integration/v2/source.ts";
import {querySchema,runQuery} from "../src/features/integration/v2/query.ts";
import {buildOpenApi} from "./build-v2-openapi.mjs";
const root=new URL("../",import.meta.url),read=p=>readFileSync(new URL(p,root),"utf8");
export const profileInventory=JSON.parse(read("docs/integrations/v6/fit-profile-inventory.json"));
export const openapi=JSON.parse(read("docs/integrations/openapi-v2.json"));
const same=(a,b)=>JSON.stringify([...a].sort())===JSON.stringify([...b].sort());
const canonical=(series,f,parent,array)=>JSON.stringify([series,f.name??f.field,parent??null,f.type,f.baseType,array,f.units]);
export function validateV2(data,{release=false,profile=profileInventory,spec=openapi}={}){
 const failures=[],check=(ok,message)=>{if(!ok)failures.push(message);};
 check(same((data.v2_contract??[]).map(d=>d.dataset),datasetNames),"V2 dataset inventory drift");
 const auditModel=read("prisma/schema.prisma").match(/model IntegrationAccessEvent\s*\{([\s\S]*?)\}/)?.[1];
 const auditWidth=Number(auditModel?.match(/\bdataset\s+String\?\s+@db\.VarChar\((\d+)\)/)?.[1]);
 check(Number.isSafeInteger(auditWidth)&&datasetNames.every(d=>d.length<=auditWidth),"V2 dataset name exceeds audit event column capacity");
 check(JSON.stringify(spec)===JSON.stringify(buildOpenApi(registry)),"V2 OpenAPI does not match the runtime registry");
 const actual=[],reviewed=[];
 for(const m of Object.values(Profile.messages))for(const f of Object.values(m.fields)){
  actual.push(canonical(m.messagesKey,f,null,f.array));
  for(const s of f.subFields??[])actual.push(canonical(m.messagesKey,s,f.name,f.array));
 }
 for(const m of profile.messages)for(const f of m.fields){
  reviewed.push(canonical(m.series,f,f.parent,f.array));
  check(["athlete","sensitive","infrastructure"].includes(f.classification)&&["pending","excluded","projection-only"].includes(f.status)&&typeof profile.reasons[f.reason]==="string"&&profile.reasons[f.reason].length>0,"Unclassified FIT field "+m.series+"."+f.field);
  if(f.status==="projection-only"){
   check(f.v2&&fitDefinitions[f.v2.dataset]?.series===m.series&&registry[f.v2.dataset]?.fields.some(x=>x.id===f.v2.field),"Missing FIT runtime projection "+m.series+"."+f.field);
  }else check(!f.v2,"Unapproved FIT mapping "+m.series+"."+f.field);
 }
 check(profile.profile_version===[Profile.version.major,Profile.version.minor,Profile.version.patch].join("."),"FIT SDK profile version drift");
 check(same(actual,reviewed),"FIT profile field/type/unit/subfield inventory drift");
 check(!profile.messages.some(m=>m.fields.some(f=>f.status==="excluded"&&["outside_review","provider_code","array_units","projected"].includes(f.reason))),"FIT exclusion lacks a final field-specific rationale");
 const mapped=profile.messages.flatMap(m=>m.fields.filter(f=>f.status==="projection-only").map(f=>f.v2.dataset+"."+f.v2.field));
 const registered=Object.entries(fitDefinitions).flatMap(([d,def])=>def.fields.filter(f=>f.id!=="element_index"&&f.id!=="zone_index").map(f=>d+"."+f.id));
 check(same(mapped,registered),"FIT reverse runtime mapping drift");
 const shapeBytes=readFileSync(new URL("src/features/garmin/provider-shape-contract.mjs",root));
 const shapeHash=createHash("sha1").update("blob "+shapeBytes.length+"\0").update(shapeBytes).digest("hex");
 const shape=data.provider_shape_contract;
 check(shape?.paths===sourceShapeContract.length&&shape?.contract_git_blob===shapeHash,"Provider JSON shape contract drift");
 const shapeIndex=new Map(sourceShapeContract.map(([d,p,k,s,r,m])=>[JSON.stringify([d,...p]),{k,s,r,m}]));
 check(shapeIndex.size===sourceShapeContract.length,"Duplicate provider JSON path classification");
 for(const [d,p,k,s,r,m] of sourceShapeContract){
  check(Array.isArray(k)&&k.length>0&&typeof r==="string"&&r.length>0&&["structural","excluded","projection-only","exposed","pending"].includes(s),"Invalid provider shape classification "+d+"."+p.join("."));
  for(const x of m)check(registry[x.dataset]?.fields.some(f=>f.id===x.field),"Unknown provider shape mapping "+d+"."+p.join("."));
 }
 for(const m of profile.messages)for(const f of m.fields){
  const e=shapeIndex.get(JSON.stringify(["fit",m.series,null,f.field,...(f.array?[null]:[])]));
  check(e?.s===f.status&&JSON.stringify(e?.m)===JSON.stringify(f.v2?[f.v2]:[]),"FIT shape classification drift "+m.series+"."+f.field);
 }
 for(const f of data.registered_body_fields)check(shapeIndex.get(JSON.stringify(["body",f.field]))?.s===f.status,"Body shape classification drift "+f.field);
 for(const f of data.registered_garmin_fields){
  const parts=f.field.split("."),targets=["health","sleep","hrv"].includes(f.dataset)?[[f.dataset,...parts]]:f.dataset==="activity"||f.dataset==="activity.summary"?[["activity",...parts],["detail","summaryDTO",...parts]]:f.dataset==="heart.summary"?[["heart",...parts]]:f.dataset==="fitness.source"?[["fitness",...parts]]:f.dataset==="catalog"?[["catalog",...parts]]:[];
  for(const t of targets)check(shapeIndex.get(JSON.stringify(t))?.s===f.status,"Registered Garmin shape classification drift "+f.dataset+"."+f.field);
 }
 const entries=[...data.models.flatMap(m=>m.fields),...data.registered_body_fields,...data.registered_garmin_fields,...data.calculated];
 for(const e of entries){
  check(Array.isArray(e.v2),"Missing explicit V2 mapping "+e.source);
  for(const mapping of e.v2??[])check(registry[mapping.dataset]?.fields.some(f=>f.id===mapping.field),"Unknown V2 mapping "+e.source);
  if(e.status==="exposed")check(e.v2?.length>0,"Exposed field without typed projection "+e.source);
  if(e.status==="excluded")check(!e.v2?.length,"Excluded field has projection "+e.source);
 }
 const migration=read("prisma/migrations/202612070002_integration_v2_scopes/migration.sql");
 const arrays=[...migration.matchAll(/ARRAY\[([^\]]+)\]::text\[\]/g)].map(m=>[...m[1].matchAll(/'([^']+)'/g)].map(x=>x[1]));
 check(arrays.length===3&&same(arrays[0],["activities","daily_health","recovery","body_composition","competitions"]),"V1 database scope preservation drift");
 check(arrays.length===3&&same(arrays[1],datasetNames.map(d=>registry[d].scope)),"V2 database scope allowlist drift");
 check(arrays.length===3&&same(arrays[2],datasetNames.filter(d=>registry[d].provider).map(d=>registry[d].scope)),"V2 live provider deny-list drift");
 for(const d of datasetNames){
  const def=registry[d],recorded=data.v2_contract?.find(x=>x.dataset===d);
  check(recorded&&recorded.scope===def.scope&&recorded.provider===def.provider&&same(recorded.fields,def.fields.map(f=>f.id)),"V2 field/scope inventory drift "+d);
  check(def.scope==="v2:"+d+":read"&&!permitted({mode:"synthetic",scopes:[d]},d)&&permitted({mode:"synthetic",scopes:[def.scope]},d)&&permitted({mode:"live",scopes:[def.scope]},d)===!def.provider,"V2 authorization mismatch "+d);
  check(def.fields.every(f=>typeof f.definition==="string"&&f.definition.length&&typeof f.source==="string"&&f.source.length&&Object.hasOwn(f,"unit")&&typeof f.nullable==="boolean"&&["athlete","sensitive"].includes(f.classification)),"Incomplete V2 dictionary "+d);
  check(new Set(def.fields.map(f=>f.id)).size===def.fields.length,"Duplicate V2 field "+d);
  for(const f of def.fields)check(!/positionLat|positionLong|tokenHash|passwordHash|rawArchive|developerData/i.test(f.id),"Prohibited V2 field "+d+"."+f.id);
  if(release){
   const rows=syntheticRows(d);check(rows.length>0&&rows.every(r=>same(Object.keys(r),def.fields.map(f=>f.id))),"Synthetic runtime projection mismatch "+d);
   // All field selections must be accepted in bounded chunks, not just default fields.
   for(let i=0;i<def.fields.length;i+=32){
    const fields=def.fields.slice(i,i+32).map(f=>f.id);
    const q=querySchema.safeParse({dataset:d,start_date:"2026-12-01",end_date:"2026-12-31",fields,limit:1});
    check(q.success,"V2 runtime query rejects advertised fields "+d);
    if(q.success){const result=runQuery(q.data,rows);check(result.rows.length>0&&same(Object.keys(result.rows[0]),fields),"V2 runtime output mismatch "+d);}
   }
  }
 }
 if(release){
  check(data.status==="complete","V6 inventory is incomplete");
  check(!sourceShapeContract.some(x=>x[3]==="pending"),"V6 observed provider path semantics remain pending");
  check(!entries.some(f=>f.status==="pending"),"V6 has pending eligible relational or registered JSON projections");
  const pending=profile.messages.flatMap(m=>m.fields).filter(f=>f.status==="pending");
  check(!pending.length,"V6 FIT profile has "+pending.length+" unreviewed fields");
  check(data.unresolved.length===0,"V6 technical source inventory gaps remain documented");
  const evidence=shape?.evidence;
  check(shape?.actual_stored_data_review==="complete"&&evidence?.complete===true&&evidence?.review_required===false&&evidence?.unreviewed_paths===0&&evidence?.type_drift_paths===0&&evidence?.truncated===false&&evidence?.fit_sample_coverage_mismatches===0&&Number.isInteger(evidence?.rows_scanned)&&evidence.rows_scanned>0&&evidence.contract_git_blob===shapeHash&&/^[a-f0-9]{64}$/.test(evidence.report_sha256??"")&&Number.isFinite(Date.parse(evidence.audited_at??""))&&typeof evidence.reviewed_by==="string"&&evidence.reviewed_by.trim().length>0,"V6 actual stored provider shape audit evidence missing or stale");
 }
 return failures;
}
