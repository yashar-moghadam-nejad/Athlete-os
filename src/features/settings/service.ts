import { z } from "zod";
import { db } from "../../lib/db";
import { assertActor,DomainError,type Actor,withScope } from "../../lib/domain";
import { uuid } from "../../lib/validation";

export async function updateName(actor:Actor,form:FormData){
  if(actor.role==="VIEWER") throw new DomainError("denied");
  const displayName=z.string().trim().min(1).max(100).parse(form.get("displayName"));
  const old=z.string().trim().min(1).max(100).parse(form.get("previousName"));
  await db.$transaction(async tx=>{
    await assertActor(tx,actor);
    const r=await tx.user.updateMany({where:{id:actor.id,sessionVersion:actor.sessionVersion,isActive:true,displayName:old},data:{displayName}});
    if(r.count!==1)throw new DomainError("conflict");
  });
}
export async function listCoaches(actor:Actor){
  return withScope(actor,async(tx,s)=>{
    const coaches=await tx.user.findMany({where:{role:"COACH"},select:{id:true,displayName:true,email:true,isActive:true},orderBy:{displayName:"asc"}});
    const active=await tx.coachAssignment.findFirst({where:{athleteId:s.athleteId,revokedAt:null},select:{id:true,coachUserId:true,shareActivities:true,shareRecovery:true,shareHealth:true,sharingVersion:true}});
    return {coaches,active:active?.coachUserId??null,sharing:active};
  },true);
}
export async function changeCoach(actor:Actor,form:FormData){
  const id=uuid.parse(form.get("coachId")),operation=z.enum(["grant","revoke"]).parse(form.get("operation"));
  const expected=z.union([uuid,z.literal("")]).parse(form.get("previousCoach"));
  return withScope(actor,async(tx,s)=>{
    const active=await tx.coachAssignment.findFirst({where:{athleteId:s.athleteId,revokedAt:null}});
    if((active?.coachUserId??"")!==expected)throw new DomainError("conflict");
    if(operation==="revoke"){
      if(!active||active.coachUserId!==id)throw new DomainError("conflict");
      await tx.coachAssignment.update({where:{id:active.id},data:{revokedAt:new Date()}});return;
    }
    if(!await tx.user.findFirst({where:{id,role:"COACH",isActive:true}}))throw new DomainError("invalid");
    if(active?.coachUserId===id)return;
    if(active)await tx.coachAssignment.update({where:{id:active.id},data:{revokedAt:new Date()}});
    await tx.coachAssignment.create({data:{athleteId:s.athleteId,coachUserId:id}});
  },true);
}

export async function changeAnalyticsSharing(actor:Actor,form:FormData) {
  const assignmentId=uuid.parse(form.get("assignmentId"));
  const version=z.coerce.number().int().min(0).parse(form.get("version"));
  return withScope(actor,async(tx,s)=>{
    const result=await tx.coachAssignment.updateMany({where:{id:assignmentId,athleteId:s.athleteId,revokedAt:null,sharingVersion:version},data:{shareActivities:form.get("activities")==="on",shareRecovery:form.get("recovery")==="on",shareHealth:form.get("health")==="on",sharingVersion:{increment:1}}});
    if(result.count!==1)throw new DomainError("conflict");
  },true);
}
