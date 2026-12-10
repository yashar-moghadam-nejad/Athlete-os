import {ApiError,limits,normalize,statisticName,type RecordQuery,type Value,type Values} from "./contract.ts";
import type {Position} from "./cursors.ts";
import type {Field} from "./fields.ts";

export type Reading = {position:Position;values:Record<string,unknown>};
export const select = (all:readonly Field[], names:readonly string[]) =>
  names.map(name=>{
    const f=all.find(f=>f.name===name);
    if(!f) throw Error("Unregistered projection");
    return f;
  });
export const plannedFields = (all:readonly Field[],query:RecordQuery) =>
  select(all,[...new Set([
    ...(query.fields??[]),...query.filters.map(filter=>filter.field),
    ...(query.aggregations??[]).flatMap(item=>item.field?[item.field]:[]),
  ])]);
export const byteBudgetRows = (fields:readonly Field[],limit:number) => {
  const size=256+fields.reduce((n,f)=>n+f.name.length+24+
    (f.type==="number_array"?2080:f.type==="reference"?256:f.type==="code"?90:32),0);
  return Math.max(1,Math.min(limit,Math.floor(limits.query_projection_bytes/size)));
};
function matches(value:Value|undefined, filter:RecordQuery["filters"][number]) {
  const target=filter.value;
  if(value==null||typeof value!==typeof target||Array.isArray(value)) return false;
  switch(filter.op) {
    case "eq":return value===target;
    case "ne":return value!==target;
    case "lt":return value<target;
    case "lte":return value<=target;
    case "gt":return value>target;
    case "gte":return value>=target;
  }
}
function readValues(reading:Reading,fields:readonly Field[]) {
  const pairs=fields.flatMap(f=>{
    if(!Object.hasOwn(reading.values,f.name)) return [];
    const value=normalize(f,reading.values[f.name]);
    return value===undefined?[]:[[f.name,value]];
  });
  return Object.fromEntries(pairs) as Values;
}
export function page(rows:Reading[],selected:readonly Field[],scan:number,options:{
  filters?:RecordQuery["filters"]; all?:readonly Field[]; provisional?:string;
}={}) {
  const candidates=rows.slice(0,scan);
  const items=candidates.flatMap(row=>{
    const values=readValues(row,options.all??selected);
    if(options.filters && !options.filters.every(filter=>matches(values[filter.field],filter))) return [];
    const out=Object.fromEntries(selected.filter(f=>Object.hasOwn(values,f.name)).map(f=>[f.name,values[f.name]]));
    const missing=selected.filter(f=>!Object.hasOwn(values,f.name)).map(f=>f.name);
    const provisional=options.provisional!==undefined&&row.position.date===options.provisional;
    return [{
      values:out,missing,
      ...(row.position.date?{date:row.position.date,data_status:provisional?"provisional":"recorded"}:{}),
      ...(row.position.ordinal!==undefined?{ordinal:row.position.ordinal}:{}),
    }];
  });
  const partial=rows.length>scan;
  return {rows:items,scanned:candidates.length,partial,position:partial?candidates.at(-1)?.position:undefined};
}
export function aggregates(rows:Reading[],fields:readonly Field[],query:RecordQuery) {
  if(rows.length>limits.aggregate_candidates) throw new ApiError("range_too_dense",413);
  const candidates=rows.map(row=>readValues(row,fields));
  const matched=candidates.filter(values=>query.filters.every(filter=>matches(values[filter.field],filter)));
  const result=Object.fromEntries((query.aggregations??[]).map(item=>{
    const source=item.field?matched.map(values=>values[item.field!]).filter(value=>value!=null):matched;
    if(item.op==="count") return [statisticName(item),source.length];
    const numbers=source.filter((value):value is number=>typeof value==="number");
    const sum=numbers.reduce((total,number)=>total+number,0);
    const result=!numbers.length?null:item.op==="avg"?sum/numbers.length:item.op==="sum"?sum:
      item.op==="min"?Math.min(...numbers):Math.max(...numbers);
    return [statisticName(item),result!==null&&Number.isFinite(result)?result:null];
  }));
  return {values:result,scanned:rows.length,matched:matched.length,partial:false};
}
