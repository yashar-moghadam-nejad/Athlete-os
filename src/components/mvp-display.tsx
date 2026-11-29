import type { TrainingSession,Race } from "@prisma/client";
import { countdown,iso,pretty } from "../lib/dates";
import { messages } from "../lib/domain";
import { TrainingCard } from "./training-card";
import { raceStatuses,raceTypes,registration } from "../lib/options";

export function Feedback({result}:{result?:string}) {
  if(!result)return null;
  return <p className={result==="ok"?"feedback success":"feedback error"} role={result==="ok"?"status":"alert"}>{result==="ok"?"تغییرات با موفقیت ثبت شد.":Object.hasOwn(messages,result)?messages[result]:messages.failure}</p>;
}
export function TrainingSummary({row}:{row:TrainingSession}) {
  const {sport,slot,trainingType,targetDurationMin,targetDistanceM,targetIntensity,notes}=row;
  return <TrainingCard row={{sport,slot,trainingType,targetDurationMin,targetDistanceM,targetIntensity,notes}} dateLabel={pretty(iso(row.trainingDate))}/>;
}
export function RaceSummary({race,now}:{race:Race;now:string}){
  const active=race.raceStatus==="PLANNED"&&iso(race.raceDate)>=now;
  return <div className="race-summary"><div><strong dir="auto">{race.name}</strong><p className="muted">{raceTypes[race.raceType]} · {pretty(iso(race.raceDate))}{race.location?" · "+race.location:""}</p><span className="tag">{registration[race.registrationStatus]}</span> <span className="tag">{race.raceStatus==="PLANNED"&&!active?"نیازمند ثبت نتیجه":raceStatuses[race.raceStatus]}</span>{active&&race.isPrimary&&<span className="tag accent-tag">هدف اصلی</span>}</div>{active&&<strong className="accent countdown-label">{countdown(iso(race.raceDate),now)}</strong>}</div>;
}
