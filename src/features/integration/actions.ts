"use server";
import {revalidatePath} from "next/cache";
import {perform} from "../../lib/actions";
import {requireActor} from "../../lib/domain";
import {createConnection,revokeConnections} from "./credentials";

export type CreateState={token?:string;error?:string};
export async function createIntegration(_previous:CreateState,form:FormData):Promise<CreateState>{
 try{
  const token=await createConnection(await requireActor(),form);
  revalidatePath("/settings");
  // Only this authenticated owner receives the token once. Do not log, persist,
  // send to chat, include in a URL, or return it from the analytical API.
  return {token};
 }catch{return {error:"ایجاد اتصال انجام نشد. مجوزها، مدت اعتبار و تأییدهای لازم را بررسی کنید."};}
}
export async function revokeIntegration(form:FormData){
 await perform("/settings",async()=>{await revokeConnections(await requireActor(),form);});
}
