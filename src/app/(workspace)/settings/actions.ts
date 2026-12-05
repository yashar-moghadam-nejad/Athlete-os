"use server";
import { perform } from "../../../lib/actions";
import { requireActor } from "../../../lib/domain";
import { changeCoach,updateName,changeAnalyticsSharing } from "../../../features/settings/service";
import { changeViewer } from "../../../features/settings/viewers";
export async function profileAction(form:FormData){
  await perform("/settings",async()=>{await updateName(await requireActor(),form);});
}
export async function coachAction(form:FormData){
  await perform("/settings",async()=>{await changeCoach(await requireActor(),form);});
}
export async function sharingAction(form:FormData){
  await perform("/settings",async()=>{await changeAnalyticsSharing(await requireActor(),form);});
}

export async function viewerAction(form: FormData) {
  await perform("/settings", async () => { await changeViewer(await requireActor(), form); });
}
