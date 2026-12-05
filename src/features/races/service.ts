import type { Prisma, Race } from "@prisma/client";
import { z } from "zod";
import { asDate,iso,today } from "../../lib/dates";
import { type Actor,DomainError,withScope } from "../../lib/domain";
import { calendarDate,durationSeconds,optionalPositive,optionalText,optionalURL,raceStatus,raceType,registration,uuid,version } from "../../lib/validation";

export function isActiveRace(r:Pick<Race,"raceDate"|"raceStatus">,now:string) {return r.raceStatus==="PLANNED"&&iso(r.raceDate)>=now;}
export function splitRaces(races:Race[],now:string) {
  const active=races.filter(r=>isActiveRace(r,now));
  return {active,history:races.filter(r=>!isActiveRace(r,now)).reverse(),primary:active.find(r=>r.isPrimary)??null,featured:active.find(r=>r.isPrimary)??active[0]??null};
}
function input(form:FormData) {
  const f=(k:string)=>String(form.get(k)??"");
  const status=raceStatus.parse(f("status"));
  const actual=durationSeconds(f("actual"));
  if(status!=="COMPLETED"&&actual!==null)throw new DomainError("invalid");
  return {name:z.string().trim().min(1).max(150).parse(f("name")),raceType:raceType.parse(f("type")),raceDate:asDate(calendarDate(f("date"),f("calendar"))),location:optionalText(200).parse(f("location")),distanceM:optionalPositive(f("distance"),z.enum(["km","m"]).parse(f("unit"))==="km"?1000:1),distanceNotes:optionalText(300).parse(f("distanceNotes")),targetFinishSeconds:durationSeconds(f("target")),registrationStatus:registration.parse(f("registration")),raceStatus:status,officialUrl:optionalURL.parse(f("url")),notes:optionalText(4000).parse(f("notes")),actualFinishSeconds:actual};
}
export function featuredRace(tx: Prisma.TransactionClient, athleteId: string, now: string) {
  return tx.race.findFirst({
    where: { athleteId, raceStatus: "PLANNED", raceDate: { gte: asDate(now) } },
    orderBy: [{ isPrimary: "desc" }, { raceDate: "asc" }, { createdAt: "asc" }, { id: "asc" }],
    select: { name: true, raceDate: true, isPrimary: true },
  });
}

export async function readRaces(actor:Actor) {
  return withScope(actor,(tx,s)=>tx.race.findMany({where:{athleteId:s.athleteId},orderBy:[{raceDate:"asc"},{createdAt:"asc"},{id:"asc"}]}),false,"shareRaces");
}
export async function changeRace(actor:Actor,form:FormData) {
  const op=String(form.get("operation")??"");
  if(!["create","edit","delete","primary","unprimary"].includes(op))throw new DomainError("invalid");
  return withScope(actor,async(tx,s)=>{
    const now=today(),owner={athleteId:s.athleteId};
    // Clear expired flags when another race is mutated; preserve its optimistic version.
    if(op==="create"){
      const data=input(form);
      await tx.race.updateMany({where:{...owner,isPrimary:true,OR:[{raceDate:{lt:asDate(now)}},{raceStatus:{not:"PLANNED"}}]},data:{isPrimary:false,version:{increment:1},updatedBy:s.actor.id}});
      await tx.race.create({data:{...data,...owner,createdBy:s.actor.id,updatedBy:s.actor.id}});return;
    }
    const id=uuid.parse(form.get("id")),expected=version.parse(form.get("version"));
    const row=await tx.race.findFirst({where:{id,...owner}});
    if(!row)throw new DomainError("missing");
    if(row.version!==expected)throw new DomainError("conflict");
    await tx.race.updateMany({where:{...owner,id:{not:id},isPrimary:true,OR:[{raceDate:{lt:asDate(now)}},{raceStatus:{not:"PLANNED"}}]},data:{isPrimary:false,version:{increment:1},updatedBy:s.actor.id}});
    if(op==="delete"){
      if(form.get("confirmed")!=="yes")throw new DomainError("invalid");
      const r=await tx.race.deleteMany({where:{id,...owner,version:expected}});if(r.count!==1)throw new DomainError("conflict");return;
    }
    if(op==="primary"||op==="unprimary"){
      if(op==="primary"){
        if(!isActiveRace(row,now))throw new DomainError("inactive");
        await tx.race.updateMany({where:{...owner,id:{not:id},isPrimary:true},data:{isPrimary:false,version:{increment:1},updatedBy:s.actor.id}});
      }
      const r=await tx.race.updateMany({where:{id,...owner,version:expected},data:{isPrimary:op==="primary",version:{increment:1},updatedBy:s.actor.id}});if(r.count!==1)throw new DomainError("conflict");return;
    }
    const data=input(form);
    const r=await tx.race.updateMany({where:{id,...owner,version:expected},data:{...data,isPrimary:row.isPrimary&&isActiveRace(data,now),updatedBy:s.actor.id,version:{increment:1}}});
    if(r.count!==1)throw new DomainError("conflict");
  });
}
