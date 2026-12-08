import {sourceShapeContract} from "./provider-shape-contract.mjs";
import {unknownSleepQualifierCount} from "./sleep-qualifiers.mjs";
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
const qualifierWarningCounts=new Set();
export function monitorProviderShape(dataset,data){
 try{
  // Never perform an unbounded walk in the Garmin ingest transaction. FIT may
  // exceed this budget; the operator scan separately inspects every stored sample.
  // Fixed eight fields; never log raw codes or identities.
  if(dataset==="sleep"){
   const unknown=unknownSleepQualifierCount(data);
   if(unknown&&!qualifierWarningCounts.has(unknown)){
    qualifierWarningCounts.add(unknown);
    console.warn(JSON.stringify({event:"provider_sleep_qualifier_review_required",dataset:"sleep",unknown_fields:unknown}));
   }
  }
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

export function classifyCollectedShapes(report){
 const types=new Set(["null","number","string","boolean","array","object"]);
 if(report?.version!==1||typeof report.complete!=="boolean"||!Number.isSafeInteger(report.rows_scanned)||report.rows_scanned<0||!Number.isSafeInteger(report.fit_sample_coverage_mismatches)||report.fit_sample_coverage_mismatches<0||!Number.isFinite(Date.parse(report.audited_at))||!Array.isArray(report.findings)||report.findings.length>100000)throw Error("Invalid local collection metadata");
 const seen=new Set(),findings=[];
 for(const f of report.findings){
  if(!observedDatasets.has(f.dataset)||!Array.isArray(f.path)||f.path.length<1||f.path.length>64||!f.path.every(p=>p===null||typeof p==="string"&&p.length<=160)||!Array.isArray(f.types)||!f.types.length||!f.types.every(t=>types.has(t))||!Number.isSafeInteger(f.occurrences)||f.occurrences<1)throw Error("Invalid local path metadata");
  const id=key(f.dataset,f.path);if(seen.has(id))throw Error("Duplicate local path metadata");seen.add(id);
  const rule=known.get(id),statuses=[...new Set(f.types.map(t=>rule?(t==="null"||rule.kinds.includes(t)?rule.status:"type_drift"):"unreviewed"))].sort();
  findings.push({dataset:f.dataset,path:f.path,types:[...new Set(f.types)].sort(),statuses,occurrences:f.occurrences});
 }
 const summary=shapeSummary({findings,truncated:!report.complete});
 return {version:1,audited_at:report.audited_at,complete:report.complete,review_required:!report.complete||report.fit_sample_coverage_mismatches>0||summary.unreviewed_paths>0||summary.type_drift_paths>0,rows_scanned:report.rows_scanned,fit_sample_coverage_mismatches:report.fit_sample_coverage_mismatches,summary,findings};
}
