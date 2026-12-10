import {z} from "zod";
import {diff,validISO} from "../../../lib/dates.ts";
import {comparison,recordFields,statistics,type Field} from "./fields.ts";
import {datasets,type Dataset} from "./scopes.ts";
import {seriesFields} from "./series-fields.ts";

export const limits = {
  days:90, record_page:100, default_record_page:40, sample_page:1000, default_sample_page:256,
  fields:40, filters:8, aggregates:6, aggregate_candidates:1024, body_bytes:16*1024,
  response_bytes:512*1024, query_projection_bytes:384*1024,
  deadline_ms:5000, statement_ms:1500, rate_per_minute:30, heavy:1, lightweight:2,
} as const;

export class ApiError extends Error {
  readonly code:string;
  readonly status:number;
  constructor(code:string,status:number) {
    super(code);
    this.code=code;
    this.status=status;
  }
}
export const invalid = () => new ApiError("invalid_query",400);
const date = z.string().refine(validISO);
export const opaque = z.string().min(30).max(768).regex(/^[A-Za-z0-9_-]+$/);
const name = z.string().min(1).max(64).regex(/^[A-Za-z][A-Za-z0-9_]*$/);
const names = z.array(name).min(1).max(limits.fields).refine(keys=>new Set(keys).size===keys.length);
const scalar = z.union([z.number().finite(),z.string().min(1).max(80),z.boolean()]);
const filters = z.array(z.strictObject({field:name,op:z.enum(comparison),value:scalar})).max(limits.filters).default([]);
const aggregate = z.strictObject({field:name.optional(),op:z.enum(statistics)});
export const recordInput = z.strictObject({
  dataset:z.enum(datasets),start_date:date,end_date:date,
  fields:names.optional(),filters,aggregations:z.array(aggregate).min(1).max(limits.aggregates).optional(),
  cursor:opaque.optional(),limit:z.number().int().min(1).max(limits.record_page).default(limits.default_record_page),
  activity_ref:opaque.optional(),parent_ref:opaque.optional(),
}).superRefine((query,ctx)=>{
  const add=()=>ctx.addIssue({code:"custom",message:"Invalid record query"});
  const activity=query.dataset==="activity"||query.dataset==="detail";
  if (!recordFields[query.dataset].length || query.dataset==="catalog" ||
      validISO(query.start_date)&&validISO(query.end_date)&&
        (query.start_date>query.end_date || diff(query.end_date,query.start_date)>=limits.days) ||
      Boolean(query.fields)===Boolean(query.aggregations) ||
      query.aggregations && query.cursor || !activity && (query.activity_ref||query.parent_ref) ||
      query.activity_ref && query.parent_ref) add();
  const specs=new Map(recordFields[query.dataset].map(field=>[field.name,field]));
  if(query.fields?.some(key=>!specs.has(key))) add();
  if(query.filters.some(item=>{
    const f=specs.get(item.field);
    return !f?.operators.includes(item.op)||normalize(f,item.value)!==item.value;
  })) add();
  const seen=new Set<string>();
  for(const item of query.aggregations??[]) {
    const key=statisticName(item);
    if(seen.has(key)||(!item.field&&item.op!=="count")||
      (item.field&&!specs.get(item.field)?.aggregations.includes(item.op))) add();
    seen.add(key);
  }
});
export type RecordQuery = z.infer<typeof recordInput>;
export const statisticName = (item:{field?:string;op:string}) => item.field ? item.op+"_"+item.field : item.op;

export const seriesInput = z.strictObject({
  dataset:z.enum(datasets),series:name,fields:names.optional(),
  date:date.optional(),activity_ref:opaque.optional(),file_ref:opaque.optional(),cursor:opaque.optional(),
  limit:z.number().int().min(1).max(limits.sample_page).default(limits.default_sample_page),
}).superRefine((query,ctx)=>{
  const fields=seriesFields[query.dataset];
  const add=()=>ctx.addIssue({code:"custom",message:"Invalid series query"});
  if(query.dataset==="fit"&&query.series==="files") {
    if(!query.activity_ref||query.date||query.file_ref||query.fields) add();
    return;
  }
  if(!fields||!Object.hasOwn(fields,query.series)||!query.fields||
    query.fields.some(key=>!fields[query.series].some(f=>f.name===key))) add();
  if(query.dataset==="fit") {
    if(!query.file_ref||query.date||query.activity_ref) add();
  } else if(query.dataset==="detail") {
    if(!query.activity_ref||query.date||query.file_ref) add();
  } else if(!query.date||query.activity_ref||query.file_ref) add();
});
export type SeriesQuery = z.infer<typeof seriesInput>;

export type Value = string|number|boolean|null|(number|null)[];
export type Values = Record<string,Value>;

export function normalize(field:Field,value:unknown):Value|undefined {
  if(value===null) return null;
  switch(field.type) {
    case "number":return typeof value==="number"&&Number.isFinite(value)?value:undefined;
    case "integer":return typeof value==="number"&&Number.isSafeInteger(value)?value:undefined;
    case "boolean":return typeof value==="boolean"?value:undefined;
    case "date":return typeof value==="string"&&validISO(value)?value:undefined;
    case "reference":return typeof value==="string"&&opaque.safeParse(value).success?value:undefined;
    case "code":return typeof value==="string"&&(field.values
      ? field.values.includes(value) : /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(value))?value:undefined;
    case "number_array":return Array.isArray(value)&&value.length<=128&&value.every(n=>
      n===null||typeof n==="number"&&Number.isFinite(n))?value:undefined;
  }
}

export function asInput<T>(schema:z.ZodType<T>, input:unknown):T {
  const result=schema.safeParse(input);
  if(!result.success) throw invalid();
  return result.data;
}

export const requiresClosedDate = (dataset:Dataset) => dataset !== "races" && dataset !== "catalog";
