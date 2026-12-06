import type { Prisma, Role, ViewerAssignment } from "@prisma/client";
import { db } from "./db";
import { getActiveUser } from "./session";

export class DomainError extends Error { constructor(public code:string) {super(code);} }
export const messages:Record<string,string>={
  invalid:"اطلاعات واردشده معتبر نیست. تاریخ، مقادیر و فیلدهای الزامی را بررسی کنید.",
  denied:"دسترسی به اطلاعات مشترک فعال نیست.",
  login:"نشست معتبر نیست؛ دوباره وارد شوید.",
  missing:"رکورد موردنظر پیدا نشد.",
  conflict:"اطلاعات تغییر کرده است؛ صفحه را بازخوانی کنید و دوباره تلاش کنید.",
  inactive:"فقط مسابقه برنامه‌ریزی‌شده امروز یا آینده می‌تواند هدف اصلی باشد.",
  failure:"عملیات انجام نشد. دوباره تلاش کنید.",
};
export type Actor={id:string;role:Role;sessionVersion:number;sessionId:string};
export type Scope={actor:Actor;athleteId:string;viewer:ViewerAssignment|null};
type ViewerRead = "dashboard" | "shareBody" | "shareRaces";
export async function requireActor():Promise<Actor> {
  const user=await getActiveUser();
  if(!user || user.mustChangePassword) throw new DomainError("login");
  return {id:user.id,role:user.role,sessionVersion:user.sessionVersion,sessionId:user.sessionId};
}
export async function assertActor(tx:Prisma.TransactionClient,actor:Actor) {
  const current=await tx.user.findFirst({where:{id:actor.id,sessions:{some:{id:actor.sessionId,expiresAt:{gt:new Date()}}}},select:{role:true,isActive:true,mustChangePassword:true,sessionVersion:true}});
  if(!current?.isActive || current.mustChangePassword || current.sessionVersion!==actor.sessionVersion || current.role!==actor.role) throw new DomainError("login");
}
// Scope is determined on the server. Resolve candidate, serialize on the athlete,
// then recheck membership, session, and all business rules inside the transaction.
export async function withScope<T>(actor:Actor,fn:(tx:Prisma.TransactionClient,scope:Scope)=>Promise<T>,athleteOnly=false,viewerRead?:ViewerRead):Promise<T> {
  return db.$transaction(async tx=>{
    if(athleteOnly && actor.role!=="ATHLETE") throw new DomainError("denied");
    if(actor.role==="VIEWER" && !viewerRead) throw new DomainError("denied");
    const candidate=actor.role==="ATHLETE"
      ? (await tx.athleteProfile.findUnique({where:{userId:actor.id},select:{id:true}}))?.id
      : actor.role==="VIEWER"
      ? (await tx.viewerAssignment.findUnique({where:{viewerUserId:actor.id,revokedAt:null},select:{athleteId:true}}))?.athleteId
      : (await tx.coachAssignment.findFirst({where:{coachUserId:actor.id,revokedAt:null},select:{athleteId:true}}))?.athleteId;
    if(!candidate) throw new DomainError("denied");
    const locked=await tx.$queryRaw<{id:string}[]>`SELECT id FROM athlete_profiles WHERE id = ${candidate}::uuid FOR UPDATE`;
    if(!locked.length) throw new DomainError("denied");
    await assertActor(tx,actor);
    if(actor.role==="COACH" && !await tx.coachAssignment.findFirst({where:{athleteId:candidate,coachUserId:actor.id,revokedAt:null},select:{id:true}})) throw new DomainError("denied");
    if(actor.role==="ATHLETE" && !await tx.athleteProfile.findFirst({where:{id:candidate,userId:actor.id},select:{id:true}})) throw new DomainError("denied");
    const viewer = actor.role==="VIEWER" ? await tx.viewerAssignment.findUnique({
      where:{viewerUserId:actor.id,athleteId:candidate,revokedAt:null},
    }) : null;
    if(actor.role==="VIEWER" && (!viewer || !viewerRead || (viewerRead!=="dashboard" && !viewer[viewerRead]))) {
      throw new DomainError("denied");
    }
    return fn(tx,{actor,athleteId:candidate,viewer});
  },{maxWait:10000,timeout:15000});
}
