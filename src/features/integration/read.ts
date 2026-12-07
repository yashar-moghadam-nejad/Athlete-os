import {Prisma} from "@prisma/client";
import {iso} from "../../lib/dates";
import {num} from "../garmin/metrics";
import type {Dataset,Row} from "./registry";
import type {Query} from "./query";

const MAX_ROWS=4096;
export class TooDense extends Error {}
type Raw={date:Date;observedAt:Date;sourceKey?:string;dataset?:string;groupKey?:string|null;typeKey?:string|null;
 duration?:number|null;distance?:number|null;avgHr?:Prisma.JsonValue;steps?:Prisma.JsonValue;active?:Prisma.JsonValue;
 resting?:Prisma.JsonValue;total?:Prisma.JsonValue;precise?:Prisma.JsonValue;vo2?:Prisma.JsonValue;
 sleep?:Prisma.JsonValue;hrv?:Prisma.JsonValue;rhr?:Prisma.JsonValue;weight?:Prisma.JsonValue;
 pbf?:Prisma.JsonValue;smm?:Prisma.JsonValue;name?:string;raceType?:string;raceStatus?:string};
const scalar=(expr:Prisma.Sql)=>Prisma.sql`CASE WHEN jsonb_typeof(${expr})='number' THEN ${expr} END`;
const divide=(n:number|null|undefined,d:number)=>typeof n==="number"&&Number.isFinite(n)&&n>=0?n/d:null;
const fitness=(r:Raw)=>[num(r.precise),num(r.vo2)].find(n=>n!==null&&n>0)??null;
function wellness(rows:Raw[],dataset:Dataset):Row[]{
 const days=new Map<string,Map<string,Raw>>();
 for(const r of rows){
  const day=iso(r.date);const m=days.get(day)??new Map<string,Raw>();
  m.set(r.dataset!,r);days.set(day,m);
 }
 return [...days].map<Row>(([date,m]):Row=>{
  const h=m.get("health"),f=m.get("fitness"),s=m.get("sleep"),v=m.get("hrv"),heart=m.get("heart");
  if(dataset==="daily_health")return {date,steps:num(h?.steps),active_kcal:num(h?.active),resting_kcal:num(h?.resting),
   total_kcal:num(h?.total),running_vo2_max:f?fitness(f):null};
  return {date,sleep_min:divide(num(s?.sleep),60),hrv_ms:num(v?.hrv),resting_hr_bpm:num(h?.rhr)??num(heart?.rhr)};
 });
}
// All identifiers and SQL fragments below are authored constants. Caller input supplies
// only athlete binding and date parameters. Project numeric JSON scalars in SQL, never
// return or load raw provider records, FIT, coordinates or free-form notes.
export async function readLive(tx:Prisma.TransactionClient,athleteId:string,q:Query){
 const from=q.start_date,to=q.end_date;
 let raw:Raw[];
 if(q.dataset==="activities"){
  raw=await tx.$queryRaw<Raw[]>`
   SELECT COALESCE(("occurredAt" AT TIME ZONE 'Asia/Tehran')::date,date) AS date,"observedAt","sourceKey","groupKey","typeKey",duration,distance,
    ${scalar(Prisma.sql`data->'averageHR'`)} AS "avgHr"
   FROM garmin_records WHERE "athleteId"=${athleteId}::uuid AND dataset='activity' AND "parentId" IS NULL
    AND (("occurredAt" >= (${from}::date::timestamp AT TIME ZONE 'Asia/Tehran')
     AND "occurredAt" < ((${to}::date+1)::timestamp AT TIME ZONE 'Asia/Tehran'))
     OR ("occurredAt" IS NULL AND date BETWEEN ${from}::date AND ${to}::date))
   ORDER BY date,"occurredAt" ASC NULLS LAST,"sourceKey" LIMIT ${MAX_ROWS+1}`;
 }else if(q.dataset==="daily_health"){
  raw=await tx.$queryRaw<Raw[]>`
   SELECT date,dataset,"observedAt","sourceKey",
    ${scalar(Prisma.sql`data->'totalSteps'`)} AS steps,
    ${scalar(Prisma.sql`data->'activeKilocalories'`)} AS active,
    ${scalar(Prisma.sql`data->'bmrKilocalories'`)} AS resting,
    ${scalar(Prisma.sql`data->'totalKilocalories'`)} AS total,
    ${scalar(Prisma.sql`data->'vo2MaxPreciseValue'`)} AS precise,
    ${scalar(Prisma.sql`data->'vo2MaxValue'`)} AS vo2
   FROM garmin_records WHERE "athleteId"=${athleteId}::uuid AND dataset IN ('health','fitness')
    AND (dataset<>'fitness' OR "sourceKey" LIKE 'generic:%')
    AND date BETWEEN ${from}::date AND ${to}::date
   ORDER BY date,"occurredAt" ASC NULLS LAST,"sourceKey" LIMIT ${MAX_ROWS+1}`;
 }else if(q.dataset==="recovery"){
  raw=await tx.$queryRaw<Raw[]>`
   SELECT date,dataset,"observedAt","sourceKey",
    ${scalar(Prisma.sql`data->'sleepTimeSeconds'`)} AS sleep,
    ${scalar(Prisma.sql`data #> '{hrvSummary,lastNightAvg}'`)} AS hrv,
    ${scalar(Prisma.sql`data->'restingHeartRate'`)} AS rhr
   FROM garmin_records WHERE "athleteId"=${athleteId}::uuid AND dataset IN ('health','heart','sleep','hrv')
    AND date BETWEEN ${from}::date AND ${to}::date
   ORDER BY date,"occurredAt" ASC NULLS LAST,"sourceKey" LIMIT ${MAX_ROWS+1}`;
 }else if(q.dataset==="body_composition"){
  raw=await tx.$queryRaw<Raw[]>`
   SELECT test_date AS date,updated_at AS "observedAt",
    ${scalar(Prisma.sql`"values"->'weight'`)} AS weight,
    ${scalar(Prisma.sql`"values"->'pbf'`)} AS pbf,
    ${scalar(Prisma.sql`"values"->'smm'`)} AS smm
   FROM body_analyses WHERE athlete_id=${athleteId}::uuid AND test_date BETWEEN ${from}::date AND ${to}::date
   ORDER BY test_date,test_time ASC NULLS LAST,created_at,id LIMIT ${MAX_ROWS+1}`;
 }else if(q.dataset==="competitions"){
  raw=await tx.$queryRaw<Raw[]>`
   SELECT race_date AS date,updated_at AS "observedAt",name,race_type::text AS "raceType",
    race_status::text AS "raceStatus",distance_m AS distance
   FROM races WHERE athlete_id=${athleteId}::uuid AND race_date BETWEEN ${from}::date AND ${to}::date
   ORDER BY race_date,created_at,id LIMIT ${MAX_ROWS+1}`;
 }else throw new Error("Unregistered dataset");
 if(raw.length>MAX_ROWS)throw new TooDense();
 let rows:Row[];
 if(q.dataset==="activities")rows=raw.map(r=>({date:iso(r.date),id:r.sourceKey!,
  sport:r.typeKey?.includes("strength")?"strength":r.groupKey??null,
  distance_km:divide(r.distance,1000),duration_min:divide(r.duration,60),avg_hr_bpm:num(r.avgHr)}));
 else if(q.dataset==="body_composition")rows=raw.map(r=>({date:iso(r.date),weight_kg:num(r.weight),body_fat_pct:num(r.pbf),skeletal_muscle_kg:num(r.smm)}));
 else if(q.dataset==="competitions")rows=raw.map(r=>({date:iso(r.date),event:r.name!,sport:r.raceType!.toLowerCase(),distance_km:divide(r.distance,1000),status:r.raceStatus!.toLowerCase()}));
 else rows=wellness(raw,q.dataset);
 const latest=raw.reduce<number|null>((n,r)=>n===null||+r.observedAt>n?+r.observedAt:n,null);
 return {rows,latest_observed_at:latest===null?null:new Date(latest).toISOString()};
}
