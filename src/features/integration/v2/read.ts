import {Prisma} from "@prisma/client";
import {iso} from "../../../lib/dates";
import {group} from "../../garmin/adapters.mjs";
import {invalid,type RecordQuery} from "./contract";
import {activityKey,fileKey,seal,type Position} from "./cursors";
import type {Field} from "./fields";
import type {Reading} from "./pages";
import type {Dataset} from "./scopes";

type Transaction = Prisma.TransactionClient;
const allowedColumns=new Set(["date","test_date","race_date","typeKey","groupKey","sourceKey","duration","calories","distance",
  "race_type","race_status","registration_status","distance_m","target_finish_seconds","actual_finish_seconds","is_primary"]);
const jsonKinds:Record<Field["type"],string>={
  number:"number",integer:"number",code:"string",date:"string",boolean:"boolean",reference:"string",number_array:"array",
};
export function jsonPath(base:Prisma.Sql,path:string) {
  return Prisma.sql`(${base} #> string_to_array(${path}, '.'))`;
}
const quotedColumn=(path:string)=>{
  if(!allowedColumns.has(path)) throw Error("Missing registered column");
  return Prisma.raw('r."'+path+'"');
};
export function jsonValue(expression:Prisma.Sql,field:Field) {
  const cap=field.type==="number_array"?2048:field.type==="code"?256:96;
  return Prisma.sql`CASE
    WHEN jsonb_typeof(${expression}) = 'null' THEN jsonb_build_object(${field.name}::text, NULL)
    WHEN jsonb_typeof(${expression}) = ${jsonKinds[field.type]}
      AND octet_length(${expression}::text) <= ${cap}
    THEN jsonb_build_object(${field.name}::text, ${expression})
    ELSE '{}'::jsonb END`;
}
const toField=(name:string,expression:Prisma.Sql)=>Prisma.sql`jsonb_build_object(${name}::text,${expression})`;
export const mergeProjection=(parts:Prisma.Sql[]) => parts.length?Prisma.join(parts," || "):Prisma.sql`'{}'::jsonb`;

function derivedProjection(field:Field,base:Prisma.Sql) {
  if(field.name==="ffm") {
    const weight=jsonPath(base,"weight"),fat=jsonPath(base,"mbf");
    return Prisma.sql`CASE
      WHEN jsonb_typeof(${weight})='number' AND jsonb_typeof(${fat})='number'
        AND octet_length(${weight}::text)<=48 AND octet_length(${fat}::text)<=48
      THEN CASE WHEN (${weight}::text)::numeric >= (${fat}::text)::numeric
        AND (${fat}::text)::numeric >= 0
        THEN ${toField(field.name,Prisma.sql`(${weight}::text)::numeric - (${fat}::text)::numeric`)}
        ELSE '{}'::jsonb END
      ELSE '{}'::jsonb END`;
  }
  if(field.name==="vo2_max") {
    const positive=(path:string)=>{
      const value=jsonPath(base,path);
      return Prisma.sql`CASE WHEN jsonb_typeof(${value})='number' AND ${value}>'0'::jsonb
        AND octet_length(${value}::text)<=48 THEN ${value} END`;
    };
    return jsonValue(Prisma.sql`COALESCE(${positive("vo2MaxPreciseValue")},${positive("vo2MaxValue")})`,field);
  }
  if(field.name==="sport_code") return toField(field.name,Prisma.sql`split_part(r."sourceKey",':',1)`);
  if(["activity_ref","parent_ref","activity_family"].includes(field.name)) return Prisma.sql`'{}'::jsonb`;
  throw Error("Missing derived projection");
}
function recordProjection(fields:readonly Field[], base:Prisma.Sql) {
  return mergeProjection(fields.map(field=>{
    if(field.retrieval==="derived") return derivedProjection(field,base);
    if(field.retrieval==="column") {
      const column=quotedColumn(field.sourcePath);
      return field.type==="code"?jsonValue(Prisma.sql`COALESCE(to_jsonb(${column}), 'null'::jsonb)`,field):toField(field.name,column);
    }
    return jsonValue(jsonPath(base,field.sourcePath),field);
  }));
}

type Raw = {date:Date; key:string; parent:string|null; values:Record<string,unknown>};
const validActivity = (key:string|null) => key&&/^\d{1,20}$/.test(key);
export async function readRecords(tx:Transaction,athleteId:string,query:RecordQuery,
  fields:readonly Field[],position:Position,count:number):Promise<Reading[]> {
  const {dataset,start_date,end_date}=query;
  let rows:Raw[];
  if(dataset==="body"||dataset==="races") {
    const body=dataset==="body";
    const table=body?Prisma.sql`body_analyses`:Prisma.sql`races`;
    const date=body?Prisma.sql`r.test_date`:Prisma.sql`r.race_date`;
    const values=recordProjection(fields,Prisma.sql`r."values"`);
    const after=position.date ? Prisma.sql`AND (${date}, r.id) > (${position.date}::date, ${position.key}::uuid)`:Prisma.empty;
    rows=await tx.$queryRaw<Raw[]>`
      SELECT ${date} AS date,r.id::text AS key,NULL::text AS parent,${values} AS values
      FROM ${table} r WHERE r.athlete_id=${athleteId}::uuid AND ${date} BETWEEN ${start_date}::date AND ${end_date}::date ${after}
      ORDER BY ${date},r.id LIMIT ${count}`;
  } else {
    const subject=query.activity_ref?Prisma.sql`AND r."sourceKey"=${activityKey(athleteId,query.activity_ref)}`:
      query.parent_ref?Prisma.sql`AND r."parentId"=${activityKey(athleteId,query.parent_ref)}`:Prisma.empty;
    const values=recordProjection(fields,Prisma.sql`r.data`);
    const after=position.date ? Prisma.sql`AND (r.date,r."sourceKey")>(${position.date}::date,${position.key})`:Prisma.empty;
    rows=await tx.$queryRaw<Raw[]>`
      SELECT r.date,r."sourceKey" AS key,r."parentId" AS parent,${values} AS values
      FROM garmin_records r
      WHERE r."athleteId"=${athleteId}::uuid AND r.dataset=${dataset}
        AND r.date BETWEEN ${start_date}::date AND ${end_date}::date ${subject} ${after}
      ORDER BY r.date,r."sourceKey" LIMIT ${count}`;
  }
  const includeActivity=fields.some(f=>f.name==="activity_ref");
  const includeParent=fields.some(f=>f.name==="parent_ref");
  return rows.map(({date,key,parent,values})=>({
    values:{...values,
      ...(includeActivity&&validActivity(key)?{activity_ref:seal(athleteId,"activity",key)}:{}),
      ...(includeParent?{parent_ref:validActivity(parent)?seal(athleteId,"activity",parent):null}:{}),
    },
    position:{date:iso(date),key},
  }));
}

export async function readCatalog(tx:Transaction,athleteId:string,fields:readonly Field[],position:Position,count:number) {
  const after=position.key?Prisma.sql`AND r."sourceKey">${position.key}`:Prisma.empty;
  const values=recordProjection(fields,Prisma.sql`r.data`);
  const rows=await tx.$queryRaw<{key:string; values:Record<string,unknown>}[]>`
    SELECT r."sourceKey" AS key,${values} AS values
    FROM garmin_records r WHERE r."athleteId"=${athleteId}::uuid AND r.dataset='catalog' ${after}
    ORDER BY r."sourceKey" LIMIT ${count}`;
  return rows.map(row=>({
    position:{key:row.key},
    values:{...row.values,activity_family:group(row.key,typeof row.values.parent_type==="string"?row.values.parent_type:undefined)},
  }));
}

export async function findDaySource(tx:Transaction,athleteId:string,dataset:Dataset,date:string) {
  const rows=await tx.$queryRaw<{key:string}[]>`
    SELECT "sourceKey" AS key FROM garmin_records WHERE "athleteId"=${athleteId}::uuid
      AND dataset=${dataset} AND "sourceKey"=${date} AND date=${date}::date`;
  return rows[0]?.key??null;
}

export async function findActivitySource(tx:Transaction,athleteId:string,token:string,today:string) {
  const key=activityKey(athleteId,token);
  const rows=await tx.$queryRaw<{key:string}[]>`
    SELECT "sourceKey" AS key FROM garmin_records WHERE "athleteId"=${athleteId}::uuid
      AND dataset='detail' AND "sourceKey"=${key} AND date<=${today}::date`;
  return rows[0]?.key??null;
}

export async function fitFiles(tx:Transaction,athleteId:string,token:string,today:string,position:Position,count:number) {
  const key=activityKey(athleteId,token);
  const after=position.key?Prisma.sql`AND link.hash>${position.key}::char(64)`:Prisma.empty;
  const rows=await tx.$queryRaw<{hash:string;available:boolean}[]>`
    SELECT link.hash,(link.status='decoded' AND r."sourceKey" IS NOT NULL) AS available
    FROM garmin_file_links link
    LEFT JOIN garmin_records r ON r."athleteId"=link."athleteId" AND r.dataset='fit'
      AND r."sourceKey"=link."activityId" || ':' || link.hash
    WHERE link."athleteId"=${athleteId}::uuid AND link."activityId"=${key} ${after}
      AND EXISTS(SELECT 1 FROM garmin_records a WHERE a."athleteId"=link."athleteId"
        AND a."sourceKey"=link."activityId" AND a.dataset IN ('activity','detail') AND a.date<=${today}::date)
    ORDER BY link.hash LIMIT ${count}`;
  return rows.map(({hash,available})=>({
    position:{key:hash},
    values:{file_ref:seal(athleteId,"fit_file",[key,hash]),available},
  }));
}

export async function findFitSource(tx:Transaction,athleteId:string,token:string,today:string) {
  const [activity,hash]=fileKey(athleteId,token);
  const key=activity+":"+hash;
  const rows=await tx.$queryRaw<{key:string}[]>`
    SELECT r."sourceKey" AS key FROM garmin_file_links link
    JOIN garmin_records r ON r."athleteId"=link."athleteId" AND r.dataset='fit' AND r."sourceKey"=${key}
    WHERE link."athleteId"=${athleteId}::uuid AND link."activityId"=${activity}
      AND link.hash=${hash}::char(64) AND link.status='decoded'
      AND EXISTS(SELECT 1 FROM garmin_records a WHERE a."athleteId"=link."athleteId"
        AND a."sourceKey"=link."activityId" AND a.dataset IN ('activity','detail') AND a.date<=${today}::date)`;
  return rows[0]?.key??null;
}

export async function readSamples(tx:Transaction,athleteId:string,dataset:Dataset,source:string,
  series:string,fields:readonly Field[],position:Position,count:number):Promise<Reading[]> {
  if(position.ordinal!==undefined&&(!Number.isSafeInteger(position.ordinal)||position.ordinal<0)) throw invalid();
  const anchor=fields.some(f=>f.sourcePath==="elapsed_ms") ? Prisma.sql`
    LEFT JOIN LATERAL (
      SELECT t."occurredAt" AS first FROM garmin_samples t
      WHERE t."athleteId"=${athleteId}::uuid AND t.dataset=${dataset} AND t."sourceKey"=${source}
        AND t.series=${series} AND t."occurredAt" IS NOT NULL ORDER BY t."occurredAt" LIMIT 1
    ) origin ON true` : Prisma.empty;
  const projection=mergeProjection(fields.map(field=>{
    if(field.retrieval==="fit_attribute") return jsonValue(jsonPath(Prisma.sql`s.attributes`,field.sourcePath),field);
    if(field.retrieval==="sample"&&field.sourcePath==="value") return toField(field.name,Prisma.sql`s.value`);
    if(field.retrieval==="sample"&&field.sourcePath==="occurredAt") {
      return toField(field.name,Prisma.sql`(EXTRACT(EPOCH FROM s."occurredAt") * 1000)::bigint`);
    }
    if(field.retrieval==="sample"&&field.sourcePath==="elapsed_ms") {
      return toField(field.name,Prisma.sql`(EXTRACT(EPOCH FROM (s."occurredAt" - origin.first))*1000)::bigint`);
    }
    throw Error("Missing registered sample projection");
  }));
  const rows=await tx.$queryRaw<{ordinal:number;values:Record<string,unknown>}[]>`
    SELECT s.ordinal,${projection} AS values FROM garmin_samples s ${anchor}
    WHERE s."athleteId"=${athleteId}::uuid AND s.dataset=${dataset} AND s."sourceKey"=${source}
      AND s.series=${series} AND s.ordinal>${position.ordinal??-1}
    ORDER BY s.ordinal LIMIT ${count}`;
  return rows.map(row=>({position:{ordinal:row.ordinal},values:row.values}));
}
