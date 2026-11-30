"use client";
import { useState } from "react";
import type { TrainingSession,WorkoutPlan } from "@prisma/client";
import { Modal } from "./dialog";
import { number } from "../lib/dates";
import { slots,sports,sportColors } from "../lib/options";
import { WorkoutBuilder } from "../features/training/workout-builder";
import type { WorkoutContent } from "../features/training/workout-types";

type Session=Pick<TrainingSession,"id"|"sport"|"slot"|"trainingType"|"targetDurationMin"|"targetDistanceM"|"targetIntensity"|"notes">;
type Plan=Pick<WorkoutPlan,"content"|"notes"|"version">;
type Sport="RUNNING"|"CYCLING"|"SWIMMING"|"STRENGTH";
function pace(speed:number){const seconds=Math.round(3600/speed);return Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");}
function WorkoutReadout({content,notes}:{content:unknown;notes:string|null}){
  if(!content||typeof content!=="object"||!("sport" in content))return <p className="muted">محتوای برنامه قابل نمایش نیست.</p>;
  const plan=content as WorkoutContent;
  return <section className="workout-readout">
    {plan.sport==="RUNNING"||plan.sport==="CYCLING"?<>{plan.blocks.map((b,i)=><article className="workout-read-step" key={i}>
      <header><strong>{i+1}. {b.name}</strong>{b.repeatCount>1&&<span>× {number(b.repeatCount)}</span>}</header>
      <div className="workout-read-metrics"><span>{number(b.durationMin)} دقیقه</span><span>{number(b.speedKph)} km/h</span>{plan.sport==="RUNNING"&&<span>Pace {pace(b.speedKph)}</span>}</div>
      {b.restSeconds!==null&&b.restSeconds>0&&<small>استراحت: {number(b.restSeconds)} ثانیه</small>}
      {b.intensity&&<small>شدت: {b.intensity}</small>}
    </article>)}</>:plan.sport==="SWIMMING"?<>{plan.blocks.map((b,i)=><article className="workout-read-step" key={i}><header><strong>{i+1}. {b.name}</strong><span>{number(b.repeatCount)} × {number(b.distanceM)} m</span></header><div className="workout-read-metrics">{b.stroke&&<span>{b.stroke}</span>}{b.restSeconds!==null&&<span>استراحت {number(b.restSeconds)} ثانیه</span>}</div></article>)}</>:<>{plan.groups.map((g,i)=><article className="workout-read-step" key={i}>
      <header><strong>{i+1}. {g.exercises.length===1?"تک حرکت":g.exercises.length===2?"سوپرست":g.exercises.length===3?"تری‌ست":"Giant Set"}</strong><span>{number(g.sets)} ست</span></header>
      {g.exercises.map((e,j)=><div className="workout-read-exercise" key={j}><span>{j+1}. {e.name}</span><strong>{e.reps}</strong></div>)}
      {g.restSeconds!==null&&g.restSeconds>0&&<small>استراحت پس از گروه: {number(g.restSeconds)} ثانیه</small>}
    </article>)}</>}
    {notes&&<div className="workout-coach-notes"><strong>توضیحات مربی</strong><p dir="auto">{notes}</p></div>}
  </section>;
}
export function TrainingCard({row,dateLabel,week,plan,canEditWorkout}:{row:Session;dateLabel:string;week:string;plan:Plan|null;canEditWorkout:boolean}){
  const [open,setOpen]=useState(false),[mode,setMode]=useState<"details"|"workout">("details");
  const sport=sports[row.sport];
  const duration=row.targetDurationMin===null?null:number(row.targetDurationMin)+" دقیقه";
  const distance=row.targetDistanceM===null?null:row.sport==="SWIMMING"?number(row.targetDistanceM)+" متر":number(row.targetDistanceM/1000)+" کیلومتر";
  const summary=[duration,distance].filter(Boolean).join(" · ");
  const canHaveWorkout=["RUNNING","CYCLING","SWIMMING","STRENGTH"].includes(row.sport);
  const workoutPlan=plan?{version:plan.version,content:plan.content,notes:plan.notes}:null;
  return <>
    <button type="button" className="session-card session-card-trigger" style={{borderInlineStartColor:sportColors[row.sport]}} aria-haspopup="dialog" aria-label={"جزئیات "+sport+(row.trainingType?"، "+row.trainingType:"")+"، "+dateLabel+"، "+slots[row.slot]} onClick={()=>{setMode("details");setOpen(true);}}>
      <strong className="sport-label" style={{color:sportColors[row.sport]}}>{sport}</strong>
      {row.trainingType&&<strong dir="auto">{row.trainingType}</strong>}
      {summary&&<small>{summary}</small>}
      {plan&&<small className="workout-plan-tag">برنامه مربی ثبت شده</small>}
    </button>
    <Modal open={open} title={mode==="workout"?"برنامه تمرینی مربی":"جزئیات فعالیت"} onClose={()=>{setOpen(false);setMode("details");}}>
      <div hidden={mode!=="details"}>
        <div className="training-detail-heading" style={{borderInlineStartColor:sportColors[row.sport]}}><h3>{sport}</h3><p className="muted">{dateLabel} · {slots[row.slot]}</p></div>
        <dl className="training-detail-list">
          {([[ "نوع ورزش",sport ],[ "تاریخ",dateLabel ],[ "نوبت",slots[row.slot] ],[ "نوع تمرین",row.trainingType ],[ "مدت هدف",duration ],[ "مسافت هدف",distance ],[ "شدت هدف",row.targetIntensity ]] as const).map(([label,value])=><div key={label}><dt>{label}</dt><dd dir="auto">{value??"—"}</dd></div>)}
        </dl>
        <section className="training-detail-notes"><h3>توضیحات فعالیت</h3><p dir="auto">{row.notes||"توضیحاتی ثبت نشده است."}</p></section>
        {canHaveWorkout&&<section className="training-detail-notes"><h3>برنامه اجرایی مربی</h3>{plan?<WorkoutReadout content={plan.content} notes={plan.notes}/>:<p className="muted">هنوز برنامه اجرایی برای این فعالیت ثبت نشده است.</p>}</section>}
        <div className="dialog-actions">{canEditWorkout&&canHaveWorkout&&<button type="button" className="button primary" onClick={()=>setMode("workout")}>{plan?"ویرایش برنامه":"تعریف برنامه"}</button>}<button className="button" type="button" onClick={()=>setOpen(false)}>بستن</button></div>
      </div>
      {canEditWorkout&&canHaveWorkout&&<div hidden={mode!=="workout"}><WorkoutBuilder sessionId={row.id} sport={row.sport as Sport} week={week} plan={workoutPlan} onCancel={()=>setMode("details")}/></div>}
    </Modal>
  </>;
}
