import { z } from "zod";
import { ascii, parseCalendar, validISO } from "./dates";
import { DomainError } from "./domain";
export const uuid=z.string().uuid();
export const version=z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(0).max(2147483646));
export const dateISO=z.string().refine(validISO);
export const slot=z.enum(["AM","PM"]);
export const sport=z.enum(["RUNNING","CYCLING","SWIMMING","STRENGTH","MOBILITY","RECOVERY","OTHER","REST"]);
export const raceType=z.enum(["RUNNING","TRIATHLON","CYCLING","SWIMMING","OTHER"]);
export const registration=z.enum(["NOT_REGISTERED","REGISTERED","CLOSED"]);
export const raceStatus=z.enum(["PLANNED","COMPLETED","CANCELLED","DNS","DNF"]);
export const optionalText=(max:number)=>z.string().trim().max(max).transform(v=>v||null);
export function calendarDate(value:string,calendar:string) {
  const parsed=parseCalendar(value,calendar);
  if(!parsed) throw new DomainError("invalid");return parsed;
}
export function optionalPositive(value:string,multiplier=1):number|null {
  const s=ascii(value.trim()).replace("٫",".");
  if(!s) return null;
  if(!/^\d+(?:\.\d+)?$/.test(s)) throw new DomainError("invalid");
  const n=Number(s)*multiplier;
  const rounded=Math.round(n);
  if(!Number.isFinite(n)||Math.abs(n-rounded)>1e-6||rounded<1||rounded>2147483647) throw new DomainError("invalid");
  return rounded;
}
export function durationSeconds(value:string):number|null {
  const v=ascii(value.trim());
  if(!v)return null;
  const m=/^(\d{1,4}):([0-5]\d):([0-5]\d)$/.exec(v);
  if(!m)throw new DomainError("invalid");
  const n=+m[1]*3600+ +m[2]*60+ +m[3];
  if(!n)throw new DomainError("invalid"); return n;
}
export function formatDuration(value:number|null) {
  if(value===null)return "";
  return [Math.floor(value/3600),Math.floor(value/60)%60,value%60].map(n=>String(n).padStart(2,"0")).join(":");
}
export const optionalURL=z.string().trim().max(2048).transform(v=>{
  if(!v)return null;
  try {const u=new URL(v);if(!["https:","http:"].includes(u.protocol)||u.username||u.password) throw Error();return u.href;}
  catch{throw new DomainError("invalid");}
});
