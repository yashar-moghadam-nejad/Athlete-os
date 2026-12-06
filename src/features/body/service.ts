import { z } from "zod";
import { asDate,iso,today } from "../../lib/dates";
import { withScope,DomainError,type Actor } from "../../lib/domain";
import { uuid,version } from "../../lib/validation";
import type { Values } from "./fields";
import { validateBody,BodyValidationError } from "./entry-validation";
import type { BodyAnalysis, Prisma } from "@prisma/client";
import type { Entry } from "./analytics";

const bodyOrder = [{ testDate: "desc" }, { testTime: { sort: "desc", nulls: "last" } },
  { createdAt: "desc" }, { id: "desc" }] satisfies Prisma.BodyAnalysisOrderByWithRelationInput[];
const bodyFields = { id: true, testDate: true, testTime: true, device: true, values: true, version: true } satisfies Prisma.BodyAnalysisSelect;

function serialize(row:Pick<BodyAnalysis, keyof typeof bodyFields>):Entry{
  return {id:row.id,testDate:iso(row.testDate),testTime:row.testTime,device:row.device,values:row.values as Values,version:row.version};
}
function parse(form:FormData){
  const {errors,date,time,device,values}=validateBody(form,today());
  if(Object.keys(errors).length||!date)throw new BodyValidationError(errors);
  return {testDate:asDate(date),testTime:time,device,values};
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
