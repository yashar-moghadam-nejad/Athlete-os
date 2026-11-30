import { Prisma } from "@prisma/client";
import { z } from "zod";
import { DomainError,withScope,type Actor } from "../../lib/domain";
import { isPastWeek,iso,today } from "../../lib/dates";
import { optionalText,uuid,version } from "../../lib/validation";
import { workoutSchemas,type WorkoutContent } from "./workout-schema";

function parseContent(raw:string,sport:"RUNNING"|"CYCLING"|"SWIMMING"|"STRENGTH"):WorkoutContent{
  if(!raw||raw.length>40000)throw new DomainError("invalid");
  let value:unknown;
  try{value=JSON.parse(raw);}catch{throw new DomainError("invalid");}
  const result=workoutSchemas[sport].safeParse(value);
  if(!result.success)throw new DomainError("invalid");
  return result.data as WorkoutContent;
}
export async function changeWorkoutPlan(actor:Actor,form:FormData){
  if(actor.role!=="COACH")throw new DomainError("denied");
  const operation=String(form.get("operation")??"");
  if(operation!=="saveWorkout"&&operation!=="deleteWorkout")throw new DomainError("invalid");
  const sessionId=uuid.parse(form.get("sessionId"));
  return withScope(actor,async(tx,s)=>{
    const session=await tx.trainingSession.findFirst({where:{id:sessionId,athleteId:s.athleteId},select:{id:true,sport:true,trainingDate:true}});
    if(!session)throw new DomainError("missing");
    if(!["RUNNING","CYCLING","SWIMMING","STRENGTH"].includes(session.sport))throw new DomainError("invalid");
    if(isPastWeek(iso(session.trainingDate),today()))throw new DomainError("past");
    const existing=await tx.workoutPlan.findUnique({where:{trainingSessionId:session.id}});
    const rawVersion=String(form.get("version")??"");
    if(operation==="deleteWorkout"){
      if(form.get("confirmed")!=="yes"||!existing)throw new DomainError("invalid");
      const expected=version.parse(rawVersion);
      const deleted=await tx.workoutPlan.deleteMany({where:{id:existing.id,version:expected}});
      if(deleted.count!==1)throw new DomainError("conflict");
      return;
    }
    const content=parseContent(String(form.get("content")??""),session.sport as "RUNNING"|"CYCLING"|"SWIMMING"|"STRENGTH");
    const notes=optionalText(4000).parse(String(form.get("notes")??""));
    if(existing){
      if(!rawVersion||version.parse(rawVersion)!==existing.version)throw new DomainError("conflict");
      const updated=await tx.workoutPlan.updateMany({where:{id:existing.id,version:existing.version},data:{content:content as unknown as Prisma.InputJsonValue,notes,updatedBy:s.actor.id,version:{increment:1}}});
      if(updated.count!==1)throw new DomainError("conflict");
    }else{
      if(rawVersion)throw new DomainError("conflict");
      await tx.workoutPlan.create({data:{trainingSessionId:session.id,content:content as unknown as Prisma.InputJsonValue,notes,createdBy:s.actor.id,updatedBy:s.actor.id}});
    }
  });
}
