"use server";
import { perform } from "../../../lib/actions";
import { requireActor } from "../../../lib/domain";
import { changeCoach,updateName } from "../../../features/settings/service";
export async function profileAction(form:FormData){
  await perform("/settings",async()=>{await updateName(await requireActor(),form);});
}
export async function coachAction(form:FormData){
  await perform("/settings",async()=>{await changeCoach(await requireActor(),form);});
}
