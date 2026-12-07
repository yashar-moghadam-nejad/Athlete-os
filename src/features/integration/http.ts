import {countSecurityDenial} from "../../lib/security-events";
import {admit,audit,authorized,bearer,permitted,type Credential} from "./credentials";
import {datasetNames,describe,isDataset,registry,type Dataset} from "./registry";
import {querySchema,runQuery} from "./query";
import {readLive,TooDense} from "./read";
import {synthetic} from "./synthetic";

type Operation="status"|"datasets"|"describe"|"query";
const MAX_BODY=16*1024,MAX_RESPONSE=64*1024;
const state=globalThis as typeof globalThis & {integrationAdmission?:{inFlight:number;start:number;count:number}};
export const gate=state.integrationAdmission??={inFlight:0,start:Date.now(),count:0};
const headers={"Cache-Control":"private, no-store, max-age=0","Pragma":"no-cache","Vary":"Authorization",
 "X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Type":"application/json; charset=utf-8"};
function response(data:unknown,status=200):Response{
 const body=JSON.stringify(data);
 if(Buffer.byteLength(body,"utf8")>MAX_RESPONSE)return error("response_too_large",413);
 return new Response(body,{status,headers:{...headers,...(status===429?{"Retry-After":"60"}:{}),...(status===401?{"WWW-Authenticate":"Bearer"}:{})}});
}
function error(code:string,status:number):Response{return response({error:{code}},status);}
function limited(){countSecurityDenial("integration_limit");return error("rate_limited",429);}
function denied(){countSecurityDenial("integration_denied");return error("unauthorized",401);}
class InvalidBody extends Error {}
export class BodyTooLarge extends Error {}
export async function readJson(request:Request):Promise<unknown>{
 const contentType=request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
 if(contentType!=="application/json"||!request.body||!["identity",null].includes(request.headers.get("content-encoding")))throw new InvalidBody();
 const length=request.headers.get("content-length");
 if(length&&(!/^\d+$/.test(length)||Number(length)>MAX_BODY))throw new BodyTooLarge();
 const reader=request.body.getReader(),chunks:Uint8Array[]=[];
 let timer:ReturnType<typeof setTimeout>|undefined,total=0,done=false;
 try{
  const timeout=new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new InvalidBody()),2000);});
  for(;;){
   const part=await Promise.race([reader.read(),timeout]);
   if(part.done){done=true;break;}
   total+=part.value.byteLength;if(total>MAX_BODY)throw new BodyTooLarge();
   chunks.push(part.value);
  }
  return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(Buffer.concat(chunks)));
 }catch(e){if(e instanceof BodyTooLarge)throw e;throw new InvalidBody();}
 finally{clearTimeout(timer);if(!done)void reader.cancel().catch(()=>{});reader.releaseLock();}
}
const meta=(c:Credential)=>({source:c.mode==="synthetic"?"synthetic":"athlete_os",live:c.mode==="live",timezone:"Asia/Tehran",version:"1.0.0"});
function datasetInfo(c:Credential,d:Dataset){
 const demo=c.mode==="synthetic"?synthetic[d]:null;
 return {dataset:d,definition:registry[d].definition,provenance:demo?"synthetic fixture":registry[d].source,
  record_count:demo?.length??null,first_date:demo?.[0]?.date??null,last_date:demo?.[demo.length-1]?.date??null,
  ...(demo?{}:{availability:"Use a bounded query; all-history counts and dates are not exposed."})};
}
export async function handle(request:Request,operation:Operation,requestedDataset?:string){
 const tokenHash=bearer(request);
 if(!tokenHash)return denied();
 // Bound unknown-token DB lookups and shared web-process work. The durable per-token
 // budget is charged independently of this process-local admission protection.
 if(Date.now()-gate.start>=60000){gate.start=Date.now();gate.count=0;}
 if(gate.inFlight>=4||gate.count>=240)return limited();
 gate.inFlight++;gate.count++;
 let dataset:Dataset|undefined;
 try{
  const admission=await admit(tokenHash);
  if(admission==="unauthorized")return denied();
  if(admission==="rate_limited")return limited();
  let query:ReturnType<typeof querySchema.safeParse>|undefined;
  let invalid:string|undefined;
  if(new URL(request.url).search)invalid="invalid_query";
  else if(operation==="query"){
   try{query=querySchema.safeParse(await readJson(request));if(!query.success)invalid="invalid_query";}
   catch(e){invalid=e instanceof BodyTooLarge?"request_too_large":"invalid_query";}
  }else if(operation==="describe"&&!isDataset(requestedDataset))invalid="unknown_dataset";
  dataset=operation==="describe"&&isDataset(requestedDataset)?requestedDataset:query?.success?query.data.dataset:undefined;
  const result=await authorized(tokenHash,async(tx,c)=>{
   const finish=async(data:Response,outcome:string)=>{await audit(tx,c.id,operation,outcome,dataset);return data;};
   if(invalid)return finish(error(invalid,invalid==="request_too_large"?413:invalid==="unknown_dataset"?404:400),"invalid");
   if(dataset&&!permitted(c,dataset))return finish(error("dataset_denied",403),"denied");
   const allowed=datasetNames.filter(d=>permitted(c,d));
   if(operation==="status")return finish(response({...meta(c),status:"ok",mode:c.mode,read_only:true,datasets:allowed}),"ok");
   if(operation==="datasets")return finish(response({...meta(c),datasets:allowed.map(d=>datasetInfo(c,d))}),"ok");
   if(operation==="describe"&&dataset)return finish(response({...describe(dataset),...datasetInfo(c,dataset),...meta(c)}),"ok");
   if(operation!=="query"||!query?.success||!dataset)return finish(error("invalid_query",400),"invalid");
   try{
    const read=c.mode==="synthetic"?{rows:synthetic[dataset],latest_observed_at:null}:await readLive(tx,c.athleteId,query.data);
    const result=response({...meta(c),provenance:c.mode==="synthetic"?"synthetic fixture":registry[dataset].source,
     freshness:{latest_observed_at:read.latest_observed_at,scope:"bounded source rows before filters",kind:c.mode==="synthetic"?"synthetic_fixture":"record_observation"},
     ...runQuery(query.data,read.rows)});
    return finish(result,result.ok?"ok":"too_large");
   }catch(e){if(e instanceof TooDense)return finish(error("range_too_dense",413),"too_dense");throw e;}
  });
  return result??denied();
 }catch{
  // SQL and validation errors can contain parameters. Never serialize or log them.
  countSecurityDenial("integration_failure");
  return error("temporarily_unavailable",503);
 }finally{gate.inFlight--;}
}
