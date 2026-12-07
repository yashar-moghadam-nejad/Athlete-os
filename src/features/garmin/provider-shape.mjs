import {sourceShapeContract} from "./provider-shape-contract.mjs";
const key=(dataset,path)=>JSON.stringify([dataset,...path]);
const known=new Map(sourceShapeContract.map(([d,p,k,s,r,m])=>[key(d,p),{kinds:k,status:s,reason:r,mappings:m}]));
export const observedDatasets=new Set(["activity","detail","health","heart","sleep","hrv","fitness","catalog","fit","body"]);
const kind=v=>v===null?"null":Array.isArray(v)?"array":typeof v;
const validKey=k=>typeof k==="string"&&k.length<=160;
export function scanShape(dataset,data,{maxNodes=300000,maxPaths=10000}={}){
 const findings=new Map();let visited=0,truncated=false;
 if(!observedDatasets.has(dataset))return {findings:[],visited,truncated:true};
 function visit(value,path){
  if(truncated)return;
  if(++visited>maxNodes||path.length>64){truncated=true;return;}
  const t=kind(value),id=key(dataset,path);
  if(path.length){
   const rule=known.get(id),status=rule?(t==="null"||rule.kinds.includes(t)?rule.status:"type_drift"):"unreviewed";
   const previous=findings.get(id);
   if(!previous&&findings.size>=maxPaths){truncated=true;return;}
   const item=previous??{dataset,path:[...path],types:new Set(),statuses:new Set(),occurrences:0};
   item.types.add(t);item.statuses.add(status);item.occurrences++;
   findings.set(id,item);
  }
  if(t==="array"){for(const v of value){visit(v,[...path,null]);if(truncated)break;}}
  else if(t==="object"){for(const k of Object.keys(value)){if(!validKey(k)){truncated=true;break;}visit(value[k],[...path,k]);if(truncated)break;}}
 }
 if(data===null||typeof data!=="object"||Array.isArray(data))truncated=true;
 else visit(data,[]);
 return {findings:[...findings.values()].map(({types,statuses,...f})=>({...f,types:[...types].sort(),statuses:[...statuses].sort()})),visited,truncated};
}
export function shapeSummary(result){
 return {unreviewed_paths:result.findings.filter(f=>f.statuses.includes("unreviewed")||f.statuses.includes("pending")).length,type_drift_paths:result.findings.filter(f=>f.statuses.includes("type_drift")).length,truncated:result.truncated};
}
const emitted=new Set();
export function monitorProviderShape(dataset,data){
 try{
  // Never perform an unbounded walk in the Garmin ingest transaction. FIT may
  // exceed this budget; the operator scan separately inspects every stored sample.
  const result=scanShape(dataset,data,{maxNodes:dataset==="fit"?50000:100000,maxPaths:5000}),summary=shapeSummary(result);
  if(summary.unreviewed_paths||summary.type_drift_paths||summary.truncated){
   const id=JSON.stringify([dataset,summary]);
   if(emitted.size<64&&!emitted.has(id)){emitted.add(id);console.warn(JSON.stringify({event:"provider_shape_review_required",dataset:observedDatasets.has(dataset)?dataset:"unknown",...summary}));}
  }
 }catch{
  // Audit must never interrupt ingestion or disclose payloads in an error.
  if(!emitted.has("audit_error")){emitted.add("audit_error");console.warn(JSON.stringify({event:"provider_shape_review_required",dataset:"unknown",truncated:true}));}
 }
}
