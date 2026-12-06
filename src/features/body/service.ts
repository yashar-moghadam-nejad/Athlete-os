import { z } from "zod";
import { asDate,ascii,parseCalendar,iso,today } from "../../lib/dates";
import { withScope,DomainError,type Actor } from "../../lib/domain";
import { uuid,version } from "../../lib/validation";
import { allFields,type Values,numeric } from "./fields";
import type { BodyAnalysis, Prisma } from "@prisma/client";
import type { Entry } from "./analytics";

const bodyOrder = [{ testDate: "desc" }, { testTime: { sort: "desc", nulls: "last" } },
  { createdAt: "desc" }, { id: "desc" }] satisfies Prisma.BodyAnalysisOrderByWithRelationInput[];
const bodyFields = { id: true, testDate: true, testTime: true, device: true, values: true, version: true } satisfies Prisma.BodyAnalysisSelect;

function serialize(row:Pick<BodyAnalysis, keyof typeof bodyFields>):Entry{
  return {id:row.id,testDate:iso(row.testDate),testTime:row.testTime,device:row.device,values:row.values as Values,version:row.version};
}
function parse(form:FormData){
  const f=(k:string)=>{const raw=form.get(k);return typeof raw==="string"?raw.trim():"";};
  const date=parseCalendar(f("testDate"),f("calendar"));
  if(!date||date>today())throw new DomainError("invalid");
  const time=ascii(f("testTime"));
  if(time&&!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time))throw new DomainError("invalid");
  const device=z.string().trim().min(1).max(100).parse(f("device"));
  const values:Values={};
  for(const field of allFields){
    const raw=f(field.key);if(!raw)continue;
    if(field.kind==="number"){
      const str=ascii(raw).replace("٫",".").replace("−","-");
      if(!/^[+-]?\d+(?:\.\d+)?$/.test(str))throw new DomainError("invalid");
      const value=Number(str);
      if(!Number.isFinite(value)||value<(field.min??0)||value>(field.max??1000000)||(field.integer&&!Number.isInteger(value)))throw new DomainError("invalid");
      values[field.key]=value;
    }else if(field.kind==="date"){
      const previous=parseCalendar(raw,"gregorian");
      if(!previous||previous>date)throw new DomainError("invalid");values[field.key]=previous;
    }else if(field.kind==="select"){
      if(!field.choices?.includes(raw))throw new DomainError("invalid");values[field.key]=raw;
    }else values[field.key]=z.string().max(field.key==="notes"?4000:200).parse(raw);
  }
  if(numeric(values,"weight")===null)throw new DomainError("invalid");
  for(const key of Object.keys(values).filter(k=>k.endsWith("Min"))){
    const lo=numeric(values,key),hi=numeric(values,key.slice(0,-3)+"Max");
    if(lo!==null&&hi!==null&&lo>hi)throw new DomainError("invalid");
  }
  return {testDate:asDate(date),testTime:time?time.length===5?time+":00":time:null,device,values};
}
export async function bodyEntries(tx: Prisma.TransactionClient, athleteId: string, take?: number) {
  const rows = await tx.bodyAnalysis.findMany({ where: { athleteId }, orderBy: bodyOrder, select: bodyFields, take });
  return rows.map(serialize);
}

export async function readBody(actor: Actor) {
  return withScope(actor, async (tx, scope) => ({
    canEdit: scope.actor.role === "ATHLETE", rows: await bodyEntries(tx, scope.athleteId),
  }), false, "shareBody");
}

export async function readBodyPreview(actor: Actor) {
  return withScope(actor, async (tx, scope) => ({
    canEdit: scope.actor.role === "ATHLETE", rows: await bodyEntries(tx, scope.athleteId, 2),
  }), false, "shareBody");
}
export async function changeBody(actor:Actor,form:FormData){
  return withScope(actor,async(tx,s)=>{
    const op=z.enum(["create","edit","delete"]).parse(form.get("operation"));
    const owner={athleteId:s.athleteId};
    if(op==="create"){
      await tx.bodyAnalysis.create({data:{...parse(form),...owner,createdBy:s.actor.id,updatedBy:s.actor.id}});return;
    }
    const id=uuid.parse(form.get("id")),expected=version.parse(form.get("version"));
    const row=await tx.bodyAnalysis.findFirst({where:{id,...owner}});
    if(!row)throw new DomainError("missing");
    if(row.version!==expected)throw new DomainError("conflict");
    if(op==="delete"){
      if(form.get("confirmed")!=="yes")throw new DomainError("invalid");
      const r=await tx.bodyAnalysis.deleteMany({where:{id,...owner,version:expected}});
      if(r.count!==1)throw new DomainError("conflict");return;
    }
    const r=await tx.bodyAnalysis.updateMany({where:{id,...owner,version:expected},data:{...parse(form),updatedBy:s.actor.id,version:{increment:1}}});
    if(r.count!==1)throw new DomainError("conflict");
  },true);
}
