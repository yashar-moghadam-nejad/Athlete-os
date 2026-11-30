"use server";
import { perform,field } from "../../../lib/actions";
import { requireActor } from "../../../lib/domain";
import { selectedWeek } from "../../../lib/dates";
import { changeTraining } from "../../../features/training/service";
import { changeWorkoutPlan } from "../../../features/training/workout-service";
export async function trainingAction(form:FormData){
  const week=selectedWeek(field(form,"week"));
  await perform("/training?week="+week,async()=>{await changeTraining(await requireActor(),form);});
}
export async function workoutAction(form:FormData){
  const week=selectedWeek(field(form,"week"));
  await perform("/training?week="+week,async()=>{await changeWorkoutPlan(await requireActor(),form);});
}
