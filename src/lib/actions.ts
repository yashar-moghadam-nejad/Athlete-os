import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { DomainError } from "./domain";
import { countSecurityDenial } from "./security-events";
import { ZodError } from "zod";

export function field(form:FormData,name:string) { const v=form.get(name); return typeof v==="string"?v:""; }
export async function perform(path:string,fn:()=>Promise<void>) {
  let result="ok";
  try { await fn(); }
  catch(e) {
    result=e instanceof DomainError?e.code:e instanceof ZodError?"invalid":"failure";
    if(result==="failure") console.error("MVP operation failed");
  }
  if(result==="login") redirect("/login");
  if(result==="denied") {
    countSecurityDenial("access_denied");
    redirect("/settings?access=denied");
  }
  if(result==="ok") { for(const p of ["/dashboard","/races","/body","/settings"]) revalidatePath(p); }
  redirect(path+(path.includes("?")?"&":"?")+"result="+result);
}
