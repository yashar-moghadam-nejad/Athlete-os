import {createHash,randomBytes} from "node:crypto";
import type {Prisma,IntegrationCredential} from "@prisma/client";
import {z} from "zod";
import {db} from "../../lib/db";
import {withScope,DomainError,type Actor} from "../../lib/domain";
import {datasetNames,isDataset,registry,type Dataset} from "./registry";
import {datasets,isGarmin,v2Scope} from "./v2/scopes";
import {liveV2Enabled} from "./v2/activation";

const hash=(token:string)=>createHash("sha256").update(token,"utf8").digest("hex");
export const tokenPattern=/^aos_v1_[A-Za-z0-9_-]{43}$/;
const token=(version:1|2)=> `aos_v${version}_`+randomBytes(32).toString("base64url");
const publicSelect={id:true,name:true,mode:true,version:true,scopes:true,garminConfirmedAt:true,createdAt:true,expiresAt:true,revokedAt:true,lastAccessAt:true} as const;
export type Credential = Pick<IntegrationCredential,"id"|"athleteId"|"mode"|"scopes"|"garminConfirmedAt"|"expiresAt"|"revokedAt"|"windowStart"|"requests">;
export function permitted(c:Credential,d:Dataset){
 return c.scopes.includes(d)&&(c.mode==="synthetic"||c.mode==="live"&&(!registry[d].garmin||c.garminConfirmedAt!==null));
}
export async function audit(tx:Prisma.TransactionClient,id:string,operation:string,outcome:string,dataset?:Dataset){
 await tx.integrationAccessEvent.create({data:{credentialId:id,operation,outcome,dataset:dataset??null},select:{id:true}});
}
export async function listConnections(actor:Actor){
 return withScope(actor,async(tx,s)=>{
  const now=new Date();
  const active=await tx.integrationCredential.findMany({where:{athleteId:s.athleteId,revokedAt:null,expiresAt:{gt:now}},select:publicSelect,orderBy:{createdAt:"desc"},take:5});
  const history=await tx.integrationCredential.findMany({where:{athleteId:s.athleteId,OR:[{revokedAt:{not:null}},{expiresAt:{lte:now}}]},select:publicSelect,orderBy:{createdAt:"desc"},take:45});
  const credentials=[...active.map(c=>({...c,active:true})),...history.map(c=>({...c,active:false}))];
  const events=await tx.integrationAccessEvent.findMany({where:{credential:{athleteId:s.athleteId}},select:{id:true,at:true,operation:true,outcome:true,dataset:true,credential:{select:{name:true}}},orderBy:[{at:"desc"},{id:"desc"}],take:50});
  return {credentials,events};
 },true);
}
export async function createConnection(actor:Actor,form:FormData){
 const name=z.string().trim().min(1).max(80).parse(form.get("name"));
 const mode=z.enum(["synthetic","live"]).parse(form.get("mode"));
 const days=z.enum(["1","7","30","90"]).parse(form.get("days"));
 const requestedVersion=form.get("version");
 if(requestedVersion!==null&&requestedVersion!=="1"&&requestedVersion!=="2")throw new DomainError("invalid");
 const version=requestedVersion==="2"?2:1;
 const legacy=version===1?datasetNames.filter(d=>form.get(d)==="on"):[];
 const expanded=version===2?datasets.filter(d=>form.get(v2Scope(d))==="on"):[];
 const scopes=[...legacy,...expanded.map(v2Scope)];
 const garmin=legacy.some(d=>registry[d].garmin)||expanded.some(isGarmin);
 if(version===2&&mode==="live"&&!liveV2Enabled())throw new DomainError("invalid");
 if(!scopes.length||mode==="live"&&(form.get("confirmLive")!=="on"||garmin&&form.get("confirmGarmin")!=="on"))throw new DomainError("invalid");
 return withScope(actor,async(tx,s)=>{
  const now=new Date();
  const active=await tx.integrationCredential.count({where:{athleteId:s.athleteId,revokedAt:null,expiresAt:{gt:now}}});
  if(active>=5)throw new DomainError("invalid");
  const secret=token(version);
  const c=await tx.integrationCredential.create({data:{athleteId:s.athleteId,name,mode,version,scopes,
   garminConfirmedAt:mode==="live"&&garmin?now:null,expiresAt:new Date(+now+Number(days)*86400000),
   tokenHash:hash(secret)},select:{id:true}});
  await audit(tx,c.id,"create","ok");
  return secret;
 },true);
}
export async function revokeConnections(actor:Actor,form:FormData){
 if(form.get("confirmed")!=="yes"||!["revoke","emergency"].includes(String(form.get("operation"))))throw new DomainError("invalid");
 const all=form.get("operation")==="emergency";
 const id=all?undefined:z.uuid().parse(form.get("id"));
 return withScope(actor,async(tx,s)=>{
  const rows=await tx.integrationCredential.findMany({where:{athleteId:s.athleteId,revokedAt:null,...(id?{id}:{})},select:{id:true},orderBy:{id:"asc"}});
  for(const row of rows){
   const changed=await tx.integrationCredential.updateMany({where:{id:row.id,athleteId:s.athleteId,revokedAt:null},data:{revokedAt:new Date()}});
   if(changed.count)await audit(tx,row.id,all?"emergency":"revoke","ok");
  }
 },true);
}
type Locked={id:string};
async function current(tx:Prisma.TransactionClient,tokenHash:string){
 const lock=await tx.$queryRaw<Locked[]>`SELECT id FROM integration_credentials WHERE token_hash=${tokenHash}::char(64) FOR UPDATE`;
 if(!lock.length)return null;
 const c=await tx.integrationCredential.findUnique({where:{id:lock[0].id},select:{
  id:true,athleteId:true,mode:true,scopes:true,garminConfirmedAt:true,expiresAt:true,revokedAt:true,windowStart:true,requests:true,
  athlete:{select:{user:{select:{role:true,isActive:true,mustChangePassword:true}}}}
 }});
 if(!c||c.revokedAt||+c.expiresAt<=Date.now()||!["synthetic","live"].includes(c.mode)||
  !c.athlete.user.isActive||c.athlete.user.role!=="ATHLETE"||c.athlete.user.mustChangePassword)return null;
 return c;
}
export function bearer(request:Request){
 const header=request.headers.get("authorization");
 const value=header?.match(/^Bearer (aos_v1_[A-Za-z0-9_-]{43})$/i)?.[1];
 return value&&tokenPattern.test(value)?hash(value):null;
}
export function bounded<T>(fn:(tx:Prisma.TransactionClient)=>Promise<T>){
 return db.$transaction(async tx=>{
  await tx.$executeRaw`SET LOCAL statement_timeout = '2s'`;
  await tx.$executeRaw`SET LOCAL lock_timeout = '1s'`;
  return fn(tx);
 },{maxWait:1000,timeout:3500});
}
// Commit the rate debit before query processing. A timed-out expensive query cannot
// roll it back. Row locking serializes revocation and budget across replicas.
export async function admit(tokenHash:string){
 return bounded(async tx=>{
  const c=await current(tx,tokenHash);
  if(!c)return "unauthorized" as const;
  const now=new Date(),fresh=+now-+c.windowStart>=60000;
  if(!fresh&&c.requests>=60)return "rate_limited" as const;
  await tx.integrationCredential.update({where:{id:c.id},data:{lastAccessAt:now,windowStart:fresh?now:c.windowStart,requests:fresh?1:{increment:1}},select:{id:true}});
  return "ok" as const;
 });
}
// Recheck token and owner under lock before every data read, not only at admission.
export async function authorized<T>(tokenHash:string,fn:(tx:Prisma.TransactionClient,c:Credential)=>Promise<T>){
 return bounded(async tx=>{
  const c=await current(tx,tokenHash);
  return c?fn(tx,c):null;
 });
}
export function safeDataset(value:unknown):Dataset|undefined{return isDataset(value)?value:undefined;}
