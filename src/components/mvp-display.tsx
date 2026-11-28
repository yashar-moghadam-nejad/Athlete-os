import type { TrainingSession,Race } from "@prisma/client";
import { countdown,iso,number,pretty } from "../lib/dates";
import { messages } from "../lib/domain";
import { raceStatuses,raceTypes,registration,sports,sportColors } from "../lib/options";

export function Feedback({result}:{result?:string}) {
  if(!result)return null;
  return <p className={result==="ok"?"feedback success":"feedback error"} role={result==="ok"?"status":"alert"}>{result==="ok"?"تغییرات با موفقیت ثبت شد.":Object.hasOwn(messages,result)?messages[result]:messages.failure}</p>;
}
export function TrainingSummary({row,details=false}:{row:TrainingSession;details?:boolean}) {
  return <div className="session-card" style={{borderInlineStartColor:sportColors[row.sport]}}><span className="sport-label" style={{color:sportColors[row.sport]}}>{sports[row.sport]}</span><strong dir="auto">{row.title}</strong>{row.trainingType&&<small>{row.trainingType}</small>}{(row.targetDurationMin!==null||row.targetDistanceM!==null)&&<small>{[row.targetDurationMin===null?null:number(row.targetDurationMin)+" دقیقه",row.targetDistanceM===null?null:row.sport==="SWIMMING"?number(row.targetDistanceM)+" متر":number(row.targetDistanceM/1000)+" کیلومتر"].filter(Boolean).join(" · ")}</small>}{details&&row.targetIntensity&&<small>شدت: {row.targetIntensity}</small>}{details&&row.notes&&<p className="session-notes">{row.notes}</p>}</div>;
}
export function RaceSummary({race,now}:{race:Race;now:string}){
  const active=race.raceStatus==="PLANNED"&&iso(race.raceDate)>=now;
  return <div className="race-summary"><div><strong dir="auto">{race.name}</strong><p className="muted">{raceTypes[race.raceType]} · {pretty(iso(race.raceDate))}{race.location?" · "+race.location:""}</p><span className="tag">{registration[race.registrationStatus]}</span> <span className="tag">{race.raceStatus==="PLANNED"&&!active?"نیازمند ثبت نتیجه":raceStatuses[race.raceStatus]}</span>{active&&race.isPrimary&&<span className="tag accent-tag">هدف اصلی</span>}</div>{active&&<strong className="accent countdown-label">{countdown(iso(race.raceDate),now)}</strong>}</div>;
}
