import {createHash} from "node:crypto";
import {z} from "zod";
import {validISO,diff} from "../../../lib/dates.ts";
import {datasetNames,registry,limits,type Row,type Scalar,type Field} from "./registry.ts";
const ops=["eq","ne","lt","lte","gt","gte"] as const;
const aggs=["count","sum","avg","min","max"] as const;
const key=z.string().min(1).max(100);
const distinct=(a:string[])=>new Set(a).size===a.length;
const numeric=(f:Field)=>f.type==="number"||f.type==="integer";
const typed=(v:unknown,f:Field)=>v===null||(
 numeric(f)?typeof v==="number"&&Number.isFinite(v)&&(f.type!=="integer"||Number.isInteger(v)):
 f.type==="boolean"?typeof v==="boolean":
 typeof v==="string"&&v.length<=256&&(f.type!=="date"||validISO(v))&&(f.type!=="timestamp"||/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v)&&Number.isFinite(Date.parse(v)))&&(f.type!=="enum"||Boolean(f.choices?.includes(v))));
export const querySchema=z.strictObject({
 dataset:z.enum(datasetNames),start_date:z.string().refine(validISO),end_date:z.string().refine(validISO),
 fields:z.array(key).min(1).max(limits.fields).refine(distinct).optional(),
 filters:z.array(z.strictObject({field:key,op:z.enum(ops),value:z.union([z.string().max(256),z.number().finite(),z.boolean()])})).max(limits.filters).optional(),
 aggregations:z.array(z.strictObject({op:z.enum(aggs),field:key.optional()})).min(1).max(limits.aggregations).optional(),
 group_by:z.array(key).max(limits.group_by).refine(distinct).optional(),
 limit:z.number().int().min(1).max(limits.page).default(20),cursor:z.string().max(120).optional()
}).superRefine((q,ctx)=>{
 const bad=()=>ctx.addIssue({code:"custom",message:"Invalid V2 query"});
 const fields=new Map(registry[q.dataset].fields.map(f=>[f.id,f]));
 if(validISO(q.start_date)&&validISO(q.end_date)&&(q.start_date>q.end_date||diff(q.end_date,q.start_date)>=limits.days))bad();
 if(q.fields&&q.aggregations||q.group_by&&!q.aggregations)bad();
 for(const k of [...q.fields??[],...q.group_by??[]])if(!fields.has(k))bad();
 for(const x of q.filters??[]){const f=fields.get(x.field);if(!f||!typed(x.value,f)||(!numeric(f)&&f.type!=="date"&&f.type!=="timestamp"&&x.op!=="eq"&&x.op!=="ne"))bad();}
 const aliases:string[]=[];
 for(const a of q.aggregations??[]){const f=a.field?fields.get(a.field):undefined;if(a.field&&!f||a.op!=="count"&&(!f||!numeric(f)))bad();aliases.push(alias(a));}
 if(!distinct(aliases)||aliases.some(a=>q.group_by?.includes(a)))bad();
});
export type Query=z.infer<typeof querySchema>;
type Aggregation=NonNullable<Query["aggregations"]>[number];
const alias=(a:Aggregation)=>a.field?a.op+"_"+a.field:a.op;
function matches(a:Scalar,b:Scalar,op:typeof ops[number]){if(a===null||b===null||typeof a!==typeof b)return false;switch(op){case "eq":return a===b;case "ne":return a!==b;case "lt":return a<b;case "lte":return a<=b;case "gt":return a>b;case "gte":return a>=b;}}
function aggregate(rows:Row[],a:Aggregation):number|null{
 if(a.op==="count")return a.field?rows.filter(r=>r[a.field!]!==null).length:rows.length;
 let n=0,sum=0,min=Infinity,max=-Infinity;
 for(const r of rows){const v=r[a.field!];if(typeof v==="number"){n++;sum+=v;min=Math.min(min,v);max=Math.max(max,v);}}
 if(!n)return null;
 const value=a.op==="sum"?sum:a.op==="avg"?sum/n:a.op==="min"?min:max;
 return Number.isFinite(value)?value:null;
}
export class QueryRejected extends Error {}
export function project(dataset:Query["dataset"],input:Record<string,unknown>):Row{
 return Object.fromEntries(registry[dataset].fields.map(f=>{const value=Object.hasOwn(input,f.id)?input[f.id]:null;return [f.id,typed(value,f)?value:null];})) as Row;
}
// Cursors bind to the complete normalized query and projected result revision. They are
// not authorization tokens. A changed data snapshot invalidates previous cursors.
export function runQuery(q:Query,input:readonly Row[],binding=""){
 if(input.length>limits.scan)throw new QueryRejected("range_too_dense");
 const spec=registry[q.dataset].fields;
 const inRange=input.filter(r=>typeof r.date==="string"&&r.date>=q.start_date&&r.date<=q.end_date);
 const matched=inRange.filter(r=>(q.filters??[]).every(f=>matches(r[f.field]??null,f.value,f.op)));
 const units:Record<string,string|null>=Object.create(null);
 const unit=(k:string)=>spec.find(f=>f.id===k)?.unit??null;
 const selected=q.fields??spec.slice(0,limits.fields).map(f=>f.id);
 let rows:Row[];
 if(q.aggregations){
  const keys=q.group_by??[],groups=new Map<string,{values:Row;rows:Row[]}>();
  if(!keys.length)groups.set("[]",{values:{},rows:[]});
  for(const row of matched){const values=Object.fromEntries(keys.map(k=>[k,row[k]??null]));const k=JSON.stringify(keys.map(k=>values[k]));let g=groups.get(k);if(!g){g={values,rows:[]};groups.set(k,g);}g.rows.push(row);}
  for(const k of keys)units[k]=unit(k);
  for(const a of q.aggregations)units[alias(a)]=a.op==="count"?"records":unit(a.field!);
  rows=[...groups.values()].map(g=>({...g.values,...Object.fromEntries(q.aggregations!.map(a=>[alias(a),aggregate(g.rows,a)]))}));
 }else{for(const k of selected)units[k]=unit(k);rows=matched.map(r=>Object.fromEntries(selected.map(k=>[k,r[k]??null])));}
 const {cursor,...base}=q;
 const digest=createHash("sha256").update(binding).update(JSON.stringify(base)).update(JSON.stringify(inRange)).digest("hex");
 let offset=0;
 if(cursor){const match=/^(\d{1,5})\.([a-f0-9]{64})$/.exec(cursor);if(!match||match[2]!==digest||+match[1]>=rows.length||+match[1]<1)throw new QueryRejected("invalid_cursor");offset=+match[1];}
 const page=rows.slice(offset,offset+q.limit);
 const latest=inRange.reduce<string|null>((max,r)=>typeof r.observed_at==="string"&&(!max||r.observed_at>max)?r.observed_at:max,null);
 return {dataset:q.dataset,matched:matched.length,total_results:rows.length,returned:page.length,rows:page,units,next_cursor:offset+page.length<rows.length?(offset+page.length)+"."+digest:null,
 coverage:{requested_days:diff(q.end_date,q.start_date)+1,source_rows:inRange.length,first_date:inRange[0]?.date??null,last_date:inRange[inRange.length-1]?.date??null,matched_dates:new Set(matched.map(r=>r.date)).size,non_null_by_field:Object.fromEntries(spec.map(f=>[f.id,matched.reduce((n,r)=>n+Number(r[f.id]!=null),0)]))},
 freshness:{latest_observed_at:latest,scope:"bounded source rows before filters"}};
}
