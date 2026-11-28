"use server";
import { perform,field } from "../../../lib/actions";
import { requireActor } from "../../../lib/domain";
import { selectedWeek } from "../../../lib/dates";
import { changeTraining } from "../../../features/training/service";
export async function trainingAction(form:FormData){
  const week=selectedWeek(field(form,"week"));
  await perform("/training?week="+week,async()=>{await changeTraining(await requireActor(),form);});
}
