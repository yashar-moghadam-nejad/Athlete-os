"use server";
import { perform } from "../../../lib/actions";
import { requireActor } from "../../../lib/domain";
import { changeRace } from "../../../features/races/service";
export async function raceAction(form:FormData){
  await perform("/races",async()=>{await changeRace(await requireActor(),form);});
}
