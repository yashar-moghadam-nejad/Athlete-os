import {createHash} from "node:crypto";
import {admit,authorized,audit} from "../credentials";
import {readJson,BodyTooLarge,gate} from "../http";
import {datasetNames,describe,isDataset,permitted,registry,limits} from "./registry";
import {querySchema,runQuery,QueryRejected} from "./query";
import {syntheticRows,readManual} from "./source";
type Operation="status"|"datasets"|"describe"|"query";
const headers={"Cache-Control":"private, no-store, max-age=0","Pragma":"no-cache","Vary":"Authorization","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Type":"application/json; charset=utf-8"};
function response(data:unknown,status=200):Response{
 const body=JSON.stringify(data);
 if(Buffer.byteLength(body)>limits.response_bytes)return error("response_too_large",413);
 return new Response(body,{status,headers:{...headers,...(status===401?{"WWW-Authenticate":"Bearer"}:{}),...(status===429?{"Retry-After":"60"}:{})}});
}
function error(code:string,status:number){return response({error:{code}},status);}
export async function handle(request:Request,operation:Operation,requested?:string){
 const token=request.headers.get("authorization")?.match(/^Bearer (aos_v2_[A-Za-z0-9_-]{43})$/)?.[1];
 if(!token)return error("unauthorized",401);
 if(Date.now()-gate.start>=60000){gate.start=Date.now();gate.count=0;}
 if(gate.inFlight>=4||gate.count>=240)return error("rate_limited",429);
 gate.inFlight++;gate.count++;
 const hash=createHash("sha256").update(token).digest("hex");
 try{
  const admission=await admit(hash);
  if(admission!=="ok")return error(admission,admission==="rate_limited"?429:401);
  let q:ReturnType<typeof querySchema.safeParse>|undefined;
  let invalid:string|undefined;
  if(new URL(request.url).search)invalid="invalid_query";
  else if(operation==="query"){try{q=querySchema.safeParse(await readJson(request));if(!q.success)invalid="invalid_query";}catch(e){invalid=e instanceof BodyTooLarge?"request_too_large":"invalid_query";}}
  else if(operation==="describe"&&!isDataset(requested))invalid="unknown_dataset";
  const dataset=operation==="describe"&&isDataset(requested)?requested:q?.success?q.data.dataset:undefined;
  const result=await authorized(hash,async(tx,c)=>{
   const allowed=datasetNames.filter(d=>permitted(c,d));
   const finish=async(data:Response,outcome:string)=>{await audit(tx,c.id,operation,outcome,dataset);return data;};
   if(!allowed.length)return finish(error("dataset_denied",403),"denied");
   if(invalid)return finish(error(invalid,invalid==="request_too_large"?413:invalid==="unknown_dataset"?404:400),"invalid");
   if(dataset&&!permitted(c,dataset))return finish(error("dataset_denied",403),"denied");
   const meta={version:"2.0.0",mode:c.mode,live:c.mode==="live",read_only:true,timezone:"Asia/Tehran"};
   if(operation==="status")return finish(response({...meta,status:"ok",datasets:allowed}),"ok");
   if(operation==="datasets")return finish(response({...meta,datasets:allowed.map(d=>({dataset:d,scope:registry[d].scope,provider:registry[d].provider,live_available:!registry[d].provider}))}),"ok");
   if(operation==="describe"&&dataset)return finish(response({...meta,...describe(dataset)}),"ok");
   if(operation!=="query"||!q?.success||!dataset)return finish(error("invalid_query",400),"invalid");
   try{
    const rows=c.mode==="synthetic"?syntheticRows(dataset):await readManual(tx,c.athleteId,q.data);
    const out=response({...meta,provenance:c.mode==="synthetic"?"synthetic fixture":"manual athlete record",...runQuery(q.data,rows,c.id)});
    return finish(out,out.ok?"ok":"too_large");
   }catch(e){if(e instanceof QueryRejected)return finish(error(e.message,e.message==="range_too_dense"?413:e.message==="dataset_denied"?403:400),"invalid");throw e;}
  });
  return result??error("unauthorized",401);
 }catch{return error("temporarily_unavailable",503);}
 finally{gate.inFlight--;}
}
