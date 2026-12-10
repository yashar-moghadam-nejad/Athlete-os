import {createCipheriv,createDecipheriv,createHash,randomBytes} from "node:crypto";
import {invalid} from "./contract.ts";

export type Position = {date?:string;key?:string;ordinal?:number};
const scopeKey = () => {
  const secret=process.env.AUTH_SECRET;
  if(!secret || secret.length<24) throw Error("Integration reference configuration is unavailable");
  return createHash("sha256").update("athlete-os integration v2 opaque value\0").update(secret).digest();
};
export function seal(athleteId:string,purpose:string,value:unknown) {
  const iv=randomBytes(12);
  const cipher=createCipheriv("aes-256-gcm",scopeKey(),iv);
  cipher.setAAD(Buffer.from(athleteId+"\0"+purpose));
  const result=Buffer.concat([cipher.update(JSON.stringify(value),"utf8"),cipher.final()]);
  return Buffer.concat([iv,cipher.getAuthTag(),result]).toString("base64url");
}
export function open(athleteId:string,purpose:string,token:string):unknown {
  try {
    const buffer=Buffer.from(token,"base64url");
    if(buffer.length<29||buffer.length>576||buffer.toString("base64url")!==token) throw invalid();
    const cipher=createDecipheriv("aes-256-gcm",scopeKey(),buffer.subarray(0,12));
    cipher.setAAD(Buffer.from(athleteId+"\0"+purpose));
    cipher.setAuthTag(buffer.subarray(12,28));
    return JSON.parse(Buffer.concat([cipher.update(buffer.subarray(28)),cipher.final()]).toString("utf8"));
  } catch {throw invalid();}
}
export const queryIdentity = (query:{cursor?:string},operation:string) => {
  const input={...query,cursor:undefined};
  return operation+":"+createHash("sha256").update(JSON.stringify(input)).digest("hex");
};
export const nextCursor = (athleteId:string,identity:string,position:Position) =>
  seal(athleteId,identity,{position,expires:Date.now()+15*60*1000});
export function cursorPosition(athleteId:string,identity:string,token?:string):Position {
  if(!token) return {};
  const data=open(athleteId,identity,token) as {position?:Position;expires?:number};
  if(typeof data.expires!=="number"||data.expires<Date.now()||!data.position) throw invalid();
  return data.position;
}
export function activityKey(athleteId:string,token:string):string {
  const value=open(athleteId,"activity",token);
  if(typeof value!=="string"||!/^\d{1,20}$/.test(value)) throw invalid();
  return value;
}
export function fileKey(athleteId:string,token:string):[string,string] {
  const value=open(athleteId,"fit_file",token);
  if(!Array.isArray(value)||value.length!==2||typeof value[0]!=="string"||
    !/^\d{1,20}$/.test(value[0])||typeof value[1]!=="string"||
    !/^[a-f0-9]{64}$/.test(value[1])) throw invalid();
  return [value[0],value[1]];
}
