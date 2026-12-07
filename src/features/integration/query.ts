import {z} from "zod";
import {diff,validISO} from "../../lib/dates.ts";
import {aggregateOps,datasetNames,filterOps,limits,registry,type Row,type Scalar} from "./registry.ts";
const unique = (values:string[]) => new Set(values).size===values.length;
const date = z.string().refine(validISO);
export const querySchema = z.strictObject({
 dataset:z.enum(datasetNames),start_date:date,end_date:date,
 fields:z.array(z.string().max(64)).min(1).max(limits.max_fields).refine(unique).optional(),
 filters:z.array(z.strictObject({field:z.string().max(64),op:z.enum(filterOps),value:z.union([z.string().min(1).max(64),z.number().finite()])})).min(1).max(limits.max_filters).optional(),
 aggregations:z.array(z.strictObject({op:z.enum(aggregateOps),field:z.string().max(64).optional()})).min(1).max(limits.max_aggregations).optional(),
 group_by:z.array(z.string().max(64)).min(1).max(limits.max_group_by).refine(unique).optional(),
 limit:z.number().int().min(1).max(limits.max_limit).default(limits.default_limit),
}).superRefine((q,ctx)=>{
 const bad=()=>ctx.addIssue({code:"custom",message:"Invalid integration query"});
 const fields=new Map(registry[q.dataset].fields.map(f=>[f.name,f]));
 if(validISO(q.start_date)&&validISO(q.end_date)&&(q.start_date>q.end_date||diff(q.end_date,q.start_date)>=limits.days_inclusive))bad();
 if(q.fields&&q.aggregations||q.group_by&&!q.aggregations)bad();
 for(const key of [...q.fields??[],...q.group_by??[]])if(!fields.has(key))bad();
 for(const f of q.filters??[]){
  const spec=fields.get(f.field);
  if(!spec){bad();continue;}
  if(spec.type==="number"||spec.type==="integer"){
   if(typeof f.value!=="number"||spec.type==="integer"&&!Number.isInteger(f.value))bad();
  }else if(typeof f.value!=="string"||spec.type==="date"&&!validISO(f.value)||spec.type==="string"&&f.op!=="eq"&&f.op!=="ne")bad();
 }
 const aliases:string[]=[];
 for(const a of q.aggregations??[]){
  const spec=a.field?fields.get(a.field):undefined;
  if(a.field!==undefined&&!spec||a.op!=="count"&&(!spec||!["number","integer"].includes(spec.type)))bad();
  aliases.push(alias(a));
 }
 if(!unique(aliases))bad();
});
export type Query=z.infer<typeof querySchema>;
function alias(a:NonNullable<Query["aggregations"]>[number]){return a.field?a.op+"_"+a.field:a.op;}
function match(left:Scalar|undefined,right:string|number,op:typeof filterOps[number]){
 if(left==null||typeof left!==typeof right)return false;
 switch(op){case "eq":return left===right;case "ne":return left!==right;case "lt":return left<right;case "lte":return left<=right;case "gt":return left>right;case "gte":return left>=right;}
}
function aggregate(rows:Row[],a:NonNullable<Query["aggregations"]>[number]):number|null{
 if(a.op==="count")return a.field?rows.filter(r=>r[a.field!] != null).length:rows.length;
 const v=rows.map(r=>r[a.field!]).filter((n):n is number=>typeof n==="number"&&Number.isFinite(n));
 if(!v.length)return null;
 const sum=v.reduce((s,n)=>s+n,0);
 const value=a.op==="sum"?sum:a.op==="avg"?sum/v.length:a.op==="min"?Math.min(...v):Math.max(...v);
 return Number.isFinite(value)?Number(value.toFixed(4)):null;
}
export function runQuery(q:Query,input:Row[]){
 const spec=registry[q.dataset].fields;
 const matched=input.filter(r=>typeof r.date==="string"&&r.date>=q.start_date&&r.date<=q.end_date&&
  (q.filters??[]).every(f=>match(r[f.field],f.value,f.op)));
 // Stable sort preserves database-provided tie order.
 matched.sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 const units:Record<string,string|null>={};
 const unit=(k:string)=>spec.find(f=>f.name===k)?.unit??null;
 const project=q.fields??spec.map(f=>f.name);
 let results:Row[];
 if(q.aggregations){
  const keys=q.group_by??[];
  const groups=new Map<string,{values:Row;rows:Row[]}>();
  if(!keys.length)groups.set("[]",{values:{},rows:[]});
  for(const row of matched){
   const values=Object.fromEntries(keys.map(k=>[k,row[k]??null]));
   const key=JSON.stringify(keys.map(k=>values[k]));
   let g=groups.get(key);
   if(!g){g={values,rows:[]};groups.set(key,g);}
   g.rows.push(row);
  }
  for(const k of keys)units[k]=unit(k);
  for(const a of q.aggregations)units[alias(a)]=a.op==="count"?"records":unit(a.field!);
  results=[...groups.values()].map(g=>({...g.values,...Object.fromEntries(q.aggregations!.map(a=>[alias(a),aggregate(g.rows,a)]))}));
 }else{
  for(const k of project)units[k]=unit(k);
  results=matched.map(r=>Object.fromEntries(project.map(k=>[k,r[k]??null])));
 }
 const coverage={requested_days:diff(q.end_date,q.start_date)+1,matched_dates:new Set(matched.map(r=>r.date)).size,
  non_null_by_field:Object.fromEntries(spec.map(f=>[f.name,matched.filter(r=>r[f.name]!=null).length]))};
 return {dataset:q.dataset,start_date:q.start_date,end_date:q.end_date,matched:matched.length,total_results:results.length,
  returned:Math.min(results.length,q.limit),limit:q.limit,truncated:results.length>q.limit,units,coverage,rows:results.slice(0,q.limit)};
}
