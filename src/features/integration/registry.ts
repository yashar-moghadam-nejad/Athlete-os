// External contract: explicit registration only. No raw fields or dynamic database identifiers.
export const datasetNames = ["activities", "daily_health", "recovery", "body_composition", "competitions"] as const;
export type Dataset = typeof datasetNames[number];
export type Scalar = string | number | null;
export type Row = Record<string, Scalar>;
export type Field = { name: string; type: "date" | "string" | "number" | "integer"; unit: string | null; definition: string; nullable: boolean };
const date: Field = {name:"date",type:"date",unit:"YYYY-MM-DD",definition:"Gregorian calendar date; preserve recorded local dates, Asia/Tehran workspace.",nullable:false};
const str = (name:string, definition:string, nullable=false):Field => ({name,type:"string",unit:null,definition,nullable});
const num = (name:string, unit:string, definition:string, type:Field["type"]="number"):Field => ({name,type,unit,definition,nullable:true});
type Definition = { definition:string; source:string; garmin:boolean; fields:Field[] };
export const registry: Record<Dataset, Definition> = {
 activities:{definition:"One recorded top-level workout per session.",source:"Garmin activity summary",garmin:true,fields:[date,str("id","Recorded activity identifier"),str("sport","Activity discipline",true),num("distance_km","km","Recorded distance"),num("duration_min","min","Recorded duration"),num("avg_hr_bpm","bpm","Average recorded heart rate")]},
 daily_health:{definition:"Daily movement, energy expenditure and recorded fitness estimates.",source:"Garmin health and generic fitness",garmin:true,fields:[date,num("steps","steps","Recorded total steps","integer"),num("active_kcal","kcal","Active energy expenditure"),num("resting_kcal","kcal","Reported BMR energy expenditure"),num("total_kcal","kcal","Provider-reported total energy expenditure"),num("running_vo2_max","mL/kg/min","Recorded running/generic VO2 max; precise value preferred")]},
 recovery:{definition:"Recorded sleep, HRV and resting heart rate by provider calendar date.",source:"Garmin sleep, HRV, health and heart",garmin:true,fields:[date,num("sleep_min","min","Recorded sleep duration excluding naps"),num("hrv_ms","ms","Last night average HRV"),num("resting_hr_bpm","bpm","Resting heart rate; health preferred over heart fallback")]},
 body_composition:{definition:"One row per body composition test.",source:"Manual body composition",garmin:false,fields:[date,num("weight_kg","kg","Recorded weight"),num("body_fat_pct","%","Recorded percentage of body fat"),num("skeletal_muscle_kg","kg","Recorded skeletal muscle mass, not SLM")]},
 competitions:{definition:"One row per race, by scheduled Gregorian date.",source:"Manual competitions",garmin:false,fields:[date,str("event","Event name"),str("sport","Race discipline"),num("distance_km","km","Recorded planned distance"),str("status","Race lifecycle status, not registration status")]},
};
export const limits = {days_inclusive:90,default_limit:20,max_limit:50,max_fields:12,max_filters:8,max_aggregations:6,max_group_by:2} as const;
export const filterOps = ["eq","ne","lt","lte","gt","gte"] as const;
export const aggregateOps = ["count","sum","avg","min","max"] as const;
export function isDataset(value:unknown):value is Dataset {return typeof value==="string" && Object.hasOwn(registry,value);}
export function describe(dataset:Dataset) {
 const d=registry[dataset];
 return {dataset,definition:d.definition,source:d.source,fields:d.fields.map(f=>({...f,
  filters:f.type==="string"?["eq","ne"]:filterOps,
  aggregations:f.type==="number"||f.type==="integer"?aggregateOps:["count"],selectable:true,groupable:true})),limits,
  operations:{projection:"Unique fields; incompatible with aggregations.",date_range:"Both dates required; inclusive Gregorian dates.",filters:"AND; missing values never match; string equality is case-sensitive.",aggregations:"count counts records or non-null field values. Numeric aggregations skip nulls; empty numeric aggregate is null. Rounded to four decimals.",group_by:"Requires aggregations; groups ordered by first occurrence, null is a distinct group.",order:"Chronological, stable within a day; aggregation before limiting."}};
}
