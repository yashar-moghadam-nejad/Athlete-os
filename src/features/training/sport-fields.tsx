"use client";
import { useId,useState } from "react";
import type { TrainingSession } from "@prisma/client";
import { DateField,Submit } from "../../components/mvp-forms";
import { slots,sports,activitySports,isActivitySport } from "../../lib/options";

const suggestions={
  STRENGTH:["Full Body","Upper Body","Lower Body","Push","Pull","Core","Hamstring & Calf","Mobility"],
  SWIMMING:["Technique","Endurance","Intervals","Recovery","Speed"],
  CYCLING:["Endurance","Intervals","Tempo","Threshold","VO2 Max","Recovery"],
  RUNNING:["Easy Run","Long Run","Tempo","Intervals","Threshold","VO2 Max","Recovery"],
} as const;
type Initial=Pick<TrainingSession,"sport"|"trainingType"|"targetDurationMin"|"targetDistanceM"|"targetIntensity"|"notes">;
export function SportFields({date,slot,row}:{date:string;slot:"AM"|"PM";row?:Initial}){
  const [sport,setSport]=useState<string>(row?.sport??"");
  const typesId=useId();
  const legacy=!!row&&sport===row.sport&&!isActivitySport(sport);
  const valid=isActivitySport(sport);
  const initial=sport===row?.sport?row:undefined;
  const distanceUnit=sport==="SWIMMING"?"m":"km";
  const hasDistance=sport!=="STRENGTH"&&sport!=="REST";
  return <>
    <label className="field">نوع ورزش<select name={legacy?undefined:"sport"} value={sport} required onChange={e=>setSport(e.target.value)}>
      <option value="" disabled>ابتدا ورزش را انتخاب کنید</option>
      {legacy&&<option value={sport} disabled>{sports[row.sport]} (سابقه قبلی)</option>}
      {activitySports.map(key=><option key={key} value={key}>{sports[key]}</option>)}
    </select></label>
    {legacy&&<><input type="hidden" name="sport" value={sport}/><p className="muted">این ورزش در سوابق قبلی ثبت شده است. برای تغییر ورزش یکی از چهار رشته جدید را انتخاب کنید.</p></>}
    {(!valid&&!legacy)?<p className="muted">پس از انتخاب ورزش، فیلدهای مربوط به فعالیت نمایش داده می‌شوند.</p>:<>
      <DateField value={date}/>
      <label className="field">نوبت<select name="slot" defaultValue={slot}>{Object.entries(slots).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
      {sport!=="REST"&&<fieldset key={sport}>
        <label className="field">نوع تمرین<input name="trainingType" maxLength={100} defaultValue={initial?.trainingType??""} list={valid?typesId:undefined} placeholder={valid?suggestions[sport].slice(0,3).join(" / "):"نوع تمرین"}/></label>
        {valid&&<datalist id={typesId}>{suggestions[sport].map(type=><option key={type} value={type}/>)}</datalist>}
        <label className="field">مدت هدف (دقیقه)<input name="duration" inputMode="numeric" defaultValue={initial?.targetDurationMin??""}/></label>
        {hasDistance&&<><label className="field">مسافت هدف ({distanceUnit==="m"?"متر":"کیلومتر"})<input name="distance" inputMode="decimal" defaultValue={initial?.targetDistanceM==null?"":distanceUnit==="m"?initial.targetDistanceM:initial.targetDistanceM/1000}/></label><input type="hidden" name="unit" value={distanceUnit}/></>}
        <label className="field">شدت هدف<input name="intensity" maxLength={100} defaultValue={initial?.targetIntensity??""} placeholder={sport==="STRENGTH"?"RPE / RIR":sport==="SWIMMING"?"RPE / Pace per 100m":sport==="CYCLING"?"HR Zone / Power / RPE": "HR Zone / Pace / RPE"}/></label>
      </fieldset>}
      <label className="field">توضیحات<textarea name="notes" maxLength={4000} defaultValue={row?.notes??""}/></label>
    </>}
    <div className="dialog-actions">{valid||legacy?<Submit>ذخیره تمرین</Submit>:<button type="submit" className="button primary" disabled>ذخیره تمرین</button>}</div>
  </>;
}
