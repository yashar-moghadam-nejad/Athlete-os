"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ZodError } from "zod";
import { requireActor,DomainError } from "../../../lib/domain";
import { changeBody } from "../../../features/body/service";
export type BodyState={error:string|null};
export async function saveBody(_previous:BodyState,form:FormData):Promise<BodyState>{
  let error:string|null=null;
  try{await changeBody(await requireActor(),form);}
  catch(e){error=e instanceof DomainError?e.code:e instanceof ZodError?"invalid":"failure";}
  if(error==="login")redirect("/login");
  if(error==="denied")redirect("/settings?access=denied");
  if(error)return {error};
  revalidatePath("/body");redirect("/body?tab=history&result=ok");
}
export async function deleteBody(form:FormData){
  await saveBody({error:null},form).then(s=>{if(s.error)redirect("/body?tab=history&result="+s.error);});
}
