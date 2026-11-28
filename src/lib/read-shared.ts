import { redirect } from "next/navigation";
import { DomainError,requireActor,type Actor } from "./domain";
import { requireSharedUser } from "./session";
export async function sharedPage<T>(read:(actor:Actor)=>Promise<T>) {
  await requireSharedUser();
  try {return await read(await requireActor());}
  catch(e){
    if(e instanceof DomainError){if(e.code==="denied")redirect("/settings?access=denied");if(e.code==="login")redirect("/login");}
    throw e;
  }
}
