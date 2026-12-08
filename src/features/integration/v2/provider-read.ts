// Provider reads are intentionally not callable by the external live API.
// This module is exercised against disposable synthetic PostgreSQL data only.
// Every SQL identifier/path originates from the checked-in, reviewed V2 registry;
// the caller cannot supply an SQL fragment, a JSON path, or an athlete identity via HTTP.
import {createHash} from "node:crypto";
import {Prisma} from "@prisma/client";
import {iso} from "../../../lib/dates.ts";
import {registry,limits,type Dataset,type Row,type Field} from "./registry.ts";
import {fitDefinitions} from "./fit-contract.ts";
import {project,QueryRejected,type Query} from "./query.ts";
const recordKinds:Partial<Record<Dataset,string>>={activities:"activity",activity_details:"detail",daily_health:"health",sleep:"sleep",hrv:"hrv",heart_summary:"heart",sport_catalog:"catalog"};
const sampleKinds:Partial<Record<Dataset,readonly [string,string]>>={
 heart_samples:["heart","heartRate"],hrv_samples:["hrv","hrv"],sleep_naps:["sleep","nap"],activity_splits:["detail","split"],
 ...Object.fromEntries(Object.entries(fitDefinitions).map(([dataset,def])=>[dataset,["fit",def.series] as const]))};
const arrayKinds:Partial<Record<Dataset,readonly [string,string]>>={activity_split_summaries:["activity","splitSummaries"],activity_exercise_summaries:["activity","summarizedExerciseSets"],body_battery_events:["health","bodyBatteryActivityEventList"]};
const fixed=new Set(["date","observed_at","record_id","activity_id","parent_id","sport","type_key","occurred_at","provider_version","is_top_level","startTimeGMT","ordinal","sample_time","occurredAt","zone_index","element_index"]);

type Selected={date:Date;observedAt:Date;sourceKey:string;dataset:string;activityId:string|null;parentId?:string|null;groupKey?:string|null;typeKey?:string|null;occurredAt?:Date|null;providerVersion?:Date|null;ordinal?:number;sampleTime?:Date|null;zoneIndex?:number;values:Record<string,unknown>};
const ts=(d:Date|null|undefined)=>d?.toISOString()??null;
const path=(root:Prisma.Sql,keys:string[])=>Prisma.sql`jsonb_extract_path(${root},${Prisma.join(keys)})`;
const scalar=(value:Prisma.Sql,f:Field)=>f.type==="enum"?
 (f.choices?.length?Prisma.sql`CASE WHEN jsonb_typeof(${value})='string' AND (${value} #>> '{}') IN (${Prisma.join(f.choices)}) THEN ${value} END`:Prisma.sql`NULL::jsonb`):
 f.type==="boolean"?Prisma.sql`CASE WHEN jsonb_typeof(${value})='boolean' THEN ${value} WHEN ${value} IN ('1'::jsonb,'"true"'::jsonb) THEN 'true'::jsonb WHEN ${value} IN ('0'::jsonb,'"false"'::jsonb) THEN 'false'::jsonb END`:
 f.type==="number"||f.type==="integer"?
 Prisma.sql`CASE WHEN jsonb_typeof(${value})='number' THEN ${value} END`:
 f.type==="timestamp"?Prisma.sql`CASE WHEN jsonb_typeof(${value})='number' THEN ${value} WHEN jsonb_typeof(${value})='string' AND length(${value} #>> '{}')<=64 THEN ${value} END`:
 Prisma.sql`CASE WHEN jsonb_typeof(${value}) IN ('string','number') AND length(${value} #>> '{}')<=256 THEN to_jsonb(${value} #>> '{}') END`;
const numeric=(value:Prisma.Sql)=>Prisma.sql`CASE WHEN jsonb_typeof(${value})='number' THEN ${value} END`;
const positive=(value:Prisma.Sql)=>Prisma.sql`CASE WHEN jsonb_typeof(${value})='number' AND ${value}>'0'::jsonb THEN ${value} END`;
// Validated against 36 same-owner top-level running activities and single-session FIT.
 // Preserve the established canonical value (including zero). Fallback only for
 // absent/JSON-null canonical values, positive numeric aliases and top-level running.
const runningAliases:Readonly<Record<string,string>>=Object.freeze({"strideLength":"avgStrideLength","verticalOscillation":"avgVerticalOscillation","maxRunCadence":"maxDoubleCadence"});
function expression(d:Dataset,f:Field):Prisma.Sql{
 const root=d==="activity_details"?Prisma.sql`r.data->'summaryDTO'`:Prisma.sql`r.data`;
 if(d==="activity_details"&&f.id.startsWith("record."))return scalar(path(Prisma.sql`r.data`,f.id.slice(7).split(".")),f);
 if(d==="fitness"){
  if(f.id==="threshold")return Prisma.sql`CASE WHEN r.dataset='detail' THEN ${positive(path(Prisma.sql`r.data`,["summaryDTO","lactateThresholdHeartRate"]))} END`;
  return Prisma.sql`CASE WHEN r.dataset='fitness' AND r."sourceKey" LIKE ${f.id+":%"} THEN COALESCE(${positive(path(root,["vo2MaxPreciseValue"]))},${positive(path(root,["vo2MaxValue"]))}) END`;
 }
 if(d==="sport_catalog"&&f.id==="key")return Prisma.sql`to_jsonb(r."sourceKey")`;
 if(arrayKinds[d])return scalar(path(Prisma.sql`elem.payload`,f.id.split(".")),f);
 if(sampleKinds[d]){
  if(f.id==="value"&&!fitDefinitions[d])return Prisma.sql`to_jsonb(s.value)`;
  if(fitDefinitions[d]?.indexed){const a=path(Prisma.sql`s.attributes`,[f.id]);return scalar(Prisma.sql`CASE WHEN jsonb_typeof(${a})=\'array\' THEN ${a}->z.idx WHEN z.idx=0 THEN ${a} END`,f);}
  return scalar(path(Prisma.sql`s.attributes`,f.id.split(".")),f);
 }
 if(d==="activities"&&Object.hasOwn(runningAliases,f.id)){
  const canonical=path(root,[f.id]),alias=path(root,[runningAliases[f.id]]);
  return Prisma.sql`CASE WHEN (${canonical} IS NULL OR ${canonical}='null'::jsonb) AND r."groupKey"='running' AND r."parentId" IS NULL THEN ${positive(alias)} ELSE ${numeric(canonical)} END`;
 }
 if((d==="activities"||d==="activity_details")&&["duration","calories","distance"].includes(f.id)){
  const column=f.id==="duration"?Prisma.sql`r.duration`:f.id==="calories"?Prisma.sql`r.calories`:Prisma.sql`r.distance`;
  return Prisma.sql`COALESCE(to_jsonb(${column}),${numeric(path(root,[f.id]))})`;
 }
 return scalar(path(root,f.id.split(".")),f);
}
function values(d:Dataset):Prisma.Sql{
 const fields=fitDefinitions[d]?fitDefinitions[d].fields.filter(f=>f.id!=="element_index"&&f.id!=="zone_index"):registry[d].fields.filter(f=>!fixed.has(f.id));
 const chunks:Prisma.Sql[]=[];
 for(let i=0;i<fields.length;i+=30){
  const pairs=fields.slice(i,i+30).flatMap(f=>[Prisma.sql`${f.id}::text`,expression(d,f)]);
  chunks.push(Prisma.sql`jsonb_build_object(${Prisma.join(pairs)})`);
 }
 return chunks.length?Prisma.join(chunks," || "):Prisma.sql`'{}'::jsonb`;
}
function timestamp(v:unknown,explicitGmt=false):string|null{
 if(explicitGmt&&typeof v==="string"&&/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?$/.test(v)){const normalized=v.replace(" ","T");const dt=new Date(normalized+"Z");if(!Number.isFinite(+dt)||dt.toISOString().slice(0,19)!==normalized.slice(0,19))return null;v=dt.toISOString();}
 if(typeof v!=="number"&&typeof v!=="string")return null;
 if(typeof v==="number"&&(!Number.isFinite(v)||v<0||v>253402300799999))return null;
 if(typeof v==="string"&&!/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(v))return null;
 const n=new Date(v);return Number.isFinite(+n)?n.toISOString():null;
}
function fromSelected(d:Dataset,r:Selected):Row{
 const v={...r.values};
 for(const f of registry[d].fields)if(f.type==="timestamp"&&Object.hasOwn(v,f.id))v[f.id]=timestamp(v[f.id],/(?:GMT|Gmt)$/.test(f.id));
 const activity=d==="activities"||d==="activity_details";
 return project(d,{...v,date:iso(r.date),observed_at:ts(r.observedAt),
  record_id:createHash("sha256").update(r.dataset+"\0"+r.sourceKey).digest("hex"),
  activity_id:r.activityId,parent_id:r.parentId??null,...(activity?{sport:r.groupKey??null,type_key:r.typeKey??null,occurred_at:ts(r.occurredAt),startTimeGMT:ts(r.occurredAt),provider_version:ts(r.providerVersion),is_top_level:r.parentId==null}:{}),
  ordinal:r.ordinal,sample_time:ts(r.sampleTime),occurredAt:ts(r.sampleTime),zone_index:r.zoneIndex,element_index:r.zoneIndex});
}
export async function readProvider(tx:Prisma.TransactionClient,athleteId:string,q:Query):Promise<Row[]>{
 const d=q.dataset;
 if(!registry[d].provider)throw new QueryRejected("dataset_denied");
 const from=q.start_date,to=q.end_date,max=limits.scan;
 const kind=recordKinds[d],sample=sampleKinds[d],array=arrayKinds[d],v=values(d);
 let rows:Selected[];
 if(array){
  const payload=path(Prisma.sql`r.data`,[array[1]]);
  const activityFilter=q.filters?.find(f=>array[0]==="activity"&&f.field==="activity_id"&&f.op==="eq"&&typeof f.value==="string")?.value;
  const filter=typeof activityFilter==="string"?Prisma.sql`AND r."sourceKey"=${activityFilter}`:Prisma.empty;
  rows=await tx.$queryRaw<Selected[]>`
   SELECT r.date,r."observedAt",r."sourceKey",r.dataset,CASE WHEN r.dataset='activity' THEN r."sourceKey" ELSE NULL END AS "activityId",
    (elem.ord-1)::integer AS ordinal,${v} AS values
   FROM garmin_records r
   CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(${payload})='array' THEN ${payload} ELSE '[]'::jsonb END) WITH ORDINALITY AS elem(payload,ord)
   WHERE r."athleteId"=${athleteId}::uuid AND r.dataset=${array[0]} AND r.date BETWEEN ${from}::date AND ${to}::date ${filter}
   ORDER BY r.date,r."sourceKey",elem.ord LIMIT ${max+1}`;
 }else if(kind||d==="fitness"){
  const date=d==="sport_catalog"?Prisma.sql`(r."observedAt" AT TIME ZONE 'UTC')::date`:Prisma.sql`r.date`;
  const condition=d==="fitness"?Prisma.sql`(r.dataset='fitness' OR (r.dataset='detail' AND ${positive(path(Prisma.sql`r.data`,["summaryDTO","lactateThresholdHeartRate"]))} IS NOT NULL))`:Prisma.sql`r.dataset=${kind}`;
  rows=await tx.$queryRaw<Selected[]>`
   SELECT ${date} AS date,r."observedAt",r."sourceKey",r.dataset,
    CASE WHEN r.dataset IN ('activity','detail') THEN r."sourceKey" ELSE NULL END AS "activityId",
    r."parentId",r."groupKey",r."typeKey",r."occurredAt",r."providerVersion",${v} AS values
   FROM garmin_records r
   WHERE r."athleteId"=${athleteId}::uuid AND ${condition} AND ${date} BETWEEN ${from}::date AND ${to}::date
   ORDER BY date,r.dataset,r."occurredAt" ASC NULLS LAST,r."sourceKey" LIMIT ${max+1}`;
 }else if(sample?.[0]==="fit"){
  // Select exactly one decoded revision per activity, with deterministic tie-breaker.
  const selectedActivity=q.filters?.find(f=>f.field==="activity_id"&&f.op==="eq"&&typeof f.value==="string")?.value;
  const activityFilter=typeof selectedActivity==="string"?Prisma.sql`AND a."sourceKey"=${selectedActivity}`:Prisma.empty;
  const indexed=fitDefinitions[d]?.indexed;
  const len=fitDefinitions[d].fields.filter(f=>f.id!=="element_index"&&f.id!=="zone_index").map(f=>Prisma.sql`CASE WHEN jsonb_typeof(s.attributes->${f.id})='array' THEN jsonb_array_length(s.attributes->${f.id}) WHEN s.attributes->${f.id} IS NOT NULL AND jsonb_typeof(s.attributes->${f.id})<>'null' THEN 1 ELSE 0 END`);
  const zoneJoin=indexed?Prisma.sql`CROSS JOIN LATERAL generate_series(0,LEAST(4097,GREATEST(${Prisma.join(len)}))-1) AS z(idx)`:Prisma.empty;
  const zoneIndex=indexed?Prisma.sql`z.idx`:Prisma.sql`NULL::integer`;
  rows=await tx.$queryRaw<Selected[]>`
   SELECT a.date,r."observedAt",r."sourceKey",r.dataset,a."sourceKey" AS "activityId",
    s.ordinal,s."occurredAt" AS "sampleTime",${zoneIndex} AS "zoneIndex",${v} AS values
   FROM garmin_records a
   JOIN LATERAL (
    SELECT l.hash FROM garmin_file_links l JOIN garmin_records f ON
     f."athleteId"=l."athleteId" AND f.dataset='fit' AND f."sourceKey"=l."activityId"||':'||l.hash
    WHERE l."athleteId"=a."athleteId" AND l."activityId"=a."sourceKey" AND l.status='decoded'
    ORDER BY l."fetchedAt" DESC,l.hash DESC LIMIT 1
   ) revision ON true
   JOIN garmin_records r ON r."athleteId"=a."athleteId" AND r.dataset='fit' AND r."sourceKey"=a."sourceKey"||':'||revision.hash
   JOIN garmin_samples s ON s."athleteId"=r."athleteId" AND s.dataset=r.dataset AND s."sourceKey"=r."sourceKey" AND s.series=${sample[1]}
   ${zoneJoin}
   WHERE a."athleteId"=${athleteId}::uuid AND a.dataset='activity' AND a.date BETWEEN ${from}::date AND ${to}::date ${activityFilter}
   ORDER BY a.date,a."sourceKey",s.ordinal,${zoneIndex} LIMIT ${max+1}`;
 }else if(sample){
  rows=await tx.$queryRaw<Selected[]>`
   SELECT r.date,r."observedAt",r."sourceKey",r.dataset,CASE WHEN r.dataset='detail' THEN r."sourceKey" ELSE NULL END AS "activityId",
    s.ordinal,s."occurredAt" AS "sampleTime",${v} AS values
   FROM garmin_records r JOIN garmin_samples s ON s."athleteId"=r."athleteId" AND s.dataset=r.dataset AND s."sourceKey"=r."sourceKey"
   WHERE r."athleteId"=${athleteId}::uuid AND r.dataset=${sample[0]} AND s.series=${sample[1]} AND r.date BETWEEN ${from}::date AND ${to}::date
   ORDER BY r.date,r."sourceKey",s.ordinal LIMIT ${max+1}`;
 }else throw new QueryRejected("dataset_denied");
 if(rows.length>max||rows.some(r=>r.zoneIndex!==undefined&&r.zoneIndex!==null&&r.zoneIndex>=4096))throw new QueryRejected("range_too_dense");
 return rows.map(r=>fromSelected(d,r));
}
