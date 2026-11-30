import { type Prisma,type Sport } from "@prisma/client";
import { z } from "zod";
import { sports,isActivitySport } from "../../lib/options";
import { asDate, diff, iso, isPastWeek, plus, today, weekStart } from "../../lib/dates";
import { DomainError, type Actor, withScope } from "../../lib/domain";
import { calendarDate, dateISO, optionalPositive, optionalText, slot, sport, uuid, version } from "../../lib/validation";

export function trainingInput(form:FormData,existing?:{sport:Sport;targetDistanceM:number|null}) {
  const f=(k:string)=>String(form.get(k)??"");
  const trainingDate=asDate(calendarDate(f("date"),f("calendar")));
  const sportValue=sport.parse(f("sport"));
  if(!isActivitySport(sportValue)&&sportValue!==existing?.sport)throw new DomainError("invalid");
  return {
    trainingDate, slot:slot.parse(f("slot")), sport:sportValue,
    trainingType:sportValue==="REST"?null:optionalText(100).parse(f("trainingType")),
    targetDurationMin:sportValue==="REST"?null:optionalPositive(f("duration")),
    targetDistanceM:sportValue==="REST"?null:sportValue==="STRENGTH"?(existing?.sport==="STRENGTH"?existing.targetDistanceM:null):optionalPositive(f("distance"),sportValue==="SWIMMING"?1:isActivitySport(sportValue)?1000:z.enum(["km","m"]).parse(f("unit"))==="km"?1000:1),
    targetIntensity:sportValue==="REST"?null:optionalText(100).parse(f("intensity")),
    notes:optionalText(4000).parse(f("notes"))
  };
}
type Data=ReturnType<typeof trainingInput>;
// Keep legacy titles in storage for historical records; new records have a generated compatibility value.
function legacyTitle(sport:Data["sport"]){return sports[sport];}
function writable(date:Date,now:string) {if(isPastWeek(iso(date),now))throw new DomainError("past");}
function range(week:string) { return {gte:asDate(week),lte:asDate(plus(week,6))}; }
const order:Prisma.TrainingSessionOrderByWithRelationInput[]=[{trainingDate:"asc"},{slot:"asc"},{createdAt:"asc"},{id:"asc"}];
function cloneData(row:Data & {title:string}):Data & {title:string} {return {trainingDate:row.trainingDate,slot:row.slot,sport:row.sport,title:row.title,trainingType:row.trainingType,targetDurationMin:row.targetDurationMin,targetDistanceM:row.targetDistanceM,targetIntensity:row.targetIntensity,notes:row.notes};}
async function cloneWorkoutPlan(tx:Prisma.TransactionClient,sourceSessionId:string,destinationSessionId:string,actorId:string){
  const source=await tx.workoutPlan.findUnique({where:{trainingSessionId:sourceSessionId}});
  if(!source)return;
  await tx.workoutPlan.create({data:{trainingSessionId:destinationSessionId,content:source.content as Prisma.InputJsonValue,notes:source.notes,createdBy:actorId,updatedBy:actorId}});
}
export async function readWeek(actor:Actor,week:string) {
  return withScope(actor,(tx,s)=>tx.trainingSession.findMany({where:{athleteId:s.athleteId,trainingDate:range(week)},orderBy:order,include:{workoutPlan:true}}));
}
export async function changeTraining(actor:Actor,form:FormData) {
  const op=String(form.get("operation")??"");
  if(!["create","edit","delete","copy","copyWeek"].includes(op))throw new DomainError("invalid");
  return withScope(actor,async(tx,s)=>{
    const now=today();
    const ownership={athleteId:s.athleteId};
    const audit={createdBy:s.actor.id,updatedBy:s.actor.id};
    if(op==="create"){
      const data=trainingInput(form);writable(data.trainingDate,now);
      await tx.trainingSession.create({data:{...data,title:legacyTitle(data.sport),...ownership,...audit}});return;
    }
    if(op==="copyWeek"){
      const from=dateISO.parse(form.get("source")),to=calendarDate(String(form.get("destination")??""),String(form.get("calendar")??""));
      if(weekStart(from)!==from || weekStart(to)!==to)throw new DomainError("invalid");
      if(from===to)throw new DomainError("same");
      writable(asDate(to),now);
      if(await tx.trainingSession.count({where:{...ownership,trainingDate:range(to)}}))throw new DomainError("nonempty");
      const source=await tx.trainingSession.findMany({where:{...ownership,trainingDate:range(from)},orderBy:order});
      if(!source.length)throw new DomainError("empty");
      for(const sourceRow of source){
        const created=await tx.trainingSession.create({data:{...cloneData(sourceRow),trainingDate:asDate(plus(to,diff(iso(sourceRow.trainingDate),from))),...ownership,...audit}});
        await cloneWorkoutPlan(tx,sourceRow.id,created.id,s.actor.id);
      }
      return;
    }
    const id=uuid.parse(form.get("id")),expected=version.parse(form.get("version"));
    const row=await tx.trainingSession.findFirst({where:{id,...ownership}});
    if(!row)throw new DomainError("missing");
    if(row.version!==expected)throw new DomainError("conflict");
    if(op==="copy"){
      const dest=asDate(calendarDate(String(form.get("destination")??""),String(form.get("calendar")??"")));
      writable(dest,now);
      const created=await tx.trainingSession.create({data:{...cloneData(row),trainingDate:dest,slot:slot.parse(form.get("slot")),...ownership,...audit}});
      await cloneWorkoutPlan(tx,row.id,created.id,s.actor.id);return;
    }
    writable(row.trainingDate,now);
    if(op==="delete"){
      if(form.get("confirmed")!=="yes")throw new DomainError("invalid");
      const result=await tx.trainingSession.deleteMany({where:{id,...ownership,version:expected}});
      if(result.count!==1)throw new DomainError("conflict");return;
    }
    const data=trainingInput(form,row);writable(data.trainingDate,now);
    if(data.sport!==row.sport && await tx.workoutPlan.findUnique({where:{trainingSessionId:row.id},select:{id:true}}))throw new DomainError("planExists");
    const result=await tx.trainingSession.updateMany({where:{id,...ownership,version:expected},data:{...data,updatedBy:s.actor.id,version:{increment:1}}});
    if(result.count!==1)throw new DomainError("conflict");
  });
}
