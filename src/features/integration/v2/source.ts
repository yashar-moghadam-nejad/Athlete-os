import type {Prisma} from "@prisma/client";
import {asDate,iso} from "../../../lib/dates.ts";
import {bodyDictionary,projectBodyValues} from "./body-projection.ts";
import {registry,type Dataset,type Row,type Field} from "./registry.ts";
import {project,QueryRejected,type Query} from "./query.ts";
const observed="2026-12-07T12:00:00.000Z";
const body=(values:unknown)=>Object.assign({},...Array.from({length:Math.ceil(bodyDictionary.length/32)},(_,i)=>projectBodyValues(values,bodyDictionary.slice(i*32,i*32+32).map(f=>f.id))));
function fake(f:Field,i:number):unknown{
 if(f.type==="date")return "2026-12-01";
 if(f.type==="timestamp")return new Date(Date.UTC(2026,11,1,6,0,i)).toISOString();
 if(f.type==="boolean")return true;
 if(f.type==="enum")return f.choices?.[0]??null;
 if(f.type==="string")return "synthetic";
 return i%7===0?0:42;
}
export function syntheticRows(d:Dataset):Row[]{
 if(d==="body_composition")return [project(d,{date:"2026-12-01",id:"demo-body-1",device:"Synthetic device",observed_at:observed,created_at:observed,...body({weight:80,mbf:16,pbf:20,smm:34})})];
 if(d==="competitions")return [project(d,{date:"2026-12-12",id:"demo-race-1",name:"Synthetic 10K",sport:"RUNNING",distance_m:10000,target_finish_s:3000,status:"PLANNED",registration_status:"REGISTERED",is_primary:true,observed_at:observed,created_at:observed})];
 const n=d==="fit_samples"?20000:3;
 return Array.from({length:n},(_,i)=>project(d,{...Object.fromEntries(registry[d].fields.map(f=>[f.id,fake(f,i)])),date:"2026-12-01",observed_at:observed,record_id:"demo-record-"+i,activity_id:"demo-run-1",parent_id:null,is_top_level:true,ordinal:i,zone_index:i,element_index:i,sample_time:new Date(Date.UTC(2026,11,1,6,0,i)).toISOString()}));
}
// Live provider datasets are deliberately disabled. Manual datasets read only owner-bound,
// bounded relational projections. No raw JSON, credentials, archives or arbitrary paths are returned.
export async function readManual(tx:Prisma.TransactionClient,athleteId:string,q:Query):Promise<Row[]>{
 const dateRange={gte:asDate(q.start_date),lte:asDate(q.end_date)},take=4097;
 if(q.dataset==="body_composition"){
  const rows=await tx.bodyAnalysis.findMany({where:{athleteId,testDate:dateRange},select:{id:true,testDate:true,testTime:true,device:true,updatedAt:true,createdAt:true,values:true},orderBy:[{testDate:"asc"},{testTime:"asc"},{id:"asc"}],take});
  if(rows.length===take)throw new QueryRejected("range_too_dense");
  return rows.map(r=>project(q.dataset,{date:iso(r.testDate),id:r.id,test_time:r.testTime,device:r.device,observed_at:r.updatedAt.toISOString(),created_at:r.createdAt.toISOString(),...body(r.values)}));
 }
 if(q.dataset==="competitions"){
  const rows=await tx.race.findMany({where:{athleteId,raceDate:dateRange},select:{id:true,raceDate:true,name:true,raceType:true,distanceM:true,targetFinishSeconds:true,actualFinishSeconds:true,registrationStatus:true,raceStatus:true,isPrimary:true,updatedAt:true,createdAt:true},orderBy:[{raceDate:"asc"},{id:"asc"}],take});
  if(rows.length===take)throw new QueryRejected("range_too_dense");
  return rows.map(r=>project(q.dataset,{date:iso(r.raceDate),id:r.id,name:r.name,sport:r.raceType,distance_m:r.distanceM,target_finish_s:r.targetFinishSeconds,actual_finish_s:r.actualFinishSeconds,registration_status:r.registrationStatus,status:r.raceStatus,is_primary:r.isPrimary,observed_at:r.updatedAt.toISOString(),created_at:r.createdAt.toISOString()}));
 }
 throw new QueryRejected("dataset_denied");
}
