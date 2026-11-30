"use client";
import { useState } from "react";
import { Submit } from "../../components/mvp-forms";
import { workoutAction } from "../../app/(workspace)/training/actions";
import type { WorkoutContent } from "./workout-types";

type Sport="RUNNING"|"CYCLING"|"SWIMMING"|"STRENGTH";
type RunRow={key:string;name:string;durationMin:string;speedKph:string;repeatCount:string;restSeconds:string;intensity:string};
type SwimRow={key:string;name:string;repeatCount:string;distanceM:string;restSeconds:string;stroke:string};
type ExerciseRow={key:string;name:string;reps:string};
type GroupRow={key:string;sets:string;restSeconds:string;exercises:ExerciseRow[]};
const key=()=>crypto.randomUUID();
const emptyRun=():RunRow=>({key:key(),name:"",durationMin:"",speedKph:"",repeatCount:"1",restSeconds:"",intensity:""});
const emptySwim=():SwimRow=>({key:key(),name:"",repeatCount:"1",distanceM:"",restSeconds:"",stroke:""});
const emptyGroup=():GroupRow=>({key:key(),sets:"3",restSeconds:"60",exercises:[{key:key(),name:"",reps:"12"}]});
const n=(value:string)=>value.trim()===""?null:Number(value);
const pace=(speed:string)=>{const v=Number(speed);if(!Number.isFinite(v)||v<=0)return "—";const seconds=Math.round(3600/v);return Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");};
function asInitial(content:unknown,sport:Sport):WorkoutContent|null{
  if(!content||typeof content!=="object"||!("sport" in content)||(content as {sport?:unknown}).sport!==sport)return null;
  return content as WorkoutContent;
}
export function WorkoutBuilder({sessionId,sport,week,plan,onCancel}:{sessionId:string;sport:Sport;week:string;plan:{version:number;content:unknown;notes:string|null}|null;onCancel:()=>void}){
  const initial=asInitial(plan?.content,sport);
  const runInitial=initial?.sport==="RUNNING"||initial?.sport==="CYCLING"?initial.blocks:null;
  const [run,setRun]=useState<RunRow[]>(()=>runInitial?runInitial.map((b,i)=>({key:"r"+i,name:b.name,durationMin:String(b.durationMin),speedKph:String(b.speedKph),repeatCount:String(b.repeatCount),restSeconds:b.restSeconds===null?"":String(b.restSeconds),intensity:b.intensity??""})): [emptyRun()]);
  const [swim,setSwim]=useState<SwimRow[]>(()=>initial?.sport==="SWIMMING"?initial.blocks.map((b,i)=>({key:"s"+i,name:b.name,repeatCount:String(b.repeatCount),distanceM:String(b.distanceM),restSeconds:b.restSeconds===null?"":String(b.restSeconds),stroke:b.stroke??""})): [emptySwim()]);
  const [groups,setGroups]=useState<GroupRow[]>(()=>initial?.sport==="STRENGTH"?initial.groups.map((g,i)=>({key:"g"+i,sets:String(g.sets),restSeconds:g.restSeconds===null?"":String(g.restSeconds),exercises:g.exercises.map((e,j)=>({key:"e"+i+"-"+j,name:e.name,reps:e.reps}))})): [emptyGroup()]);
  const [notes,setNotes]=useState(plan?.notes??"");
  const content=sport==="RUNNING"||sport==="CYCLING"
    ? {sport,blocks:run.map(({name,durationMin,speedKph,repeatCount,restSeconds,intensity})=>({name,durationMin:n(durationMin),speedKph:n(speedKph),repeatCount:n(repeatCount),restSeconds:n(restSeconds),intensity:intensity.trim()||null}))}
    : sport==="SWIMMING"
      ? {sport,blocks:swim.map(({name,repeatCount,distanceM,restSeconds,stroke})=>({name,repeatCount:n(repeatCount),distanceM:n(distanceM),restSeconds:n(restSeconds),stroke:stroke.trim()||null}))}
      : {sport,groups:groups.map(({sets,restSeconds,exercises})=>({sets:n(sets),restSeconds:n(restSeconds),exercises:exercises.map(({name,reps})=>({name,reps}))}))};
  function changeRun(index:number,field:keyof RunRow,value:string){setRun(old=>old.map((r,i)=>i===index?{...r,[field]:value}:r));}
  function changeSwim(index:number,field:keyof SwimRow,value:string){setSwim(old=>old.map((r,i)=>i===index?{...r,[field]:value}:r));}
  function changeExercise(gi:number,ei:number,field:keyof ExerciseRow,value:string){setGroups(old=>old.map((g,i)=>i===gi?{...g,exercises:g.exercises.map((e,j)=>j===ei?{...e,[field]:value}:e)}:g));}
  function move<T>(items:T[],index:number,direction:number,update:(next:T[])=>void){const next=[...items],to=index+direction;if(to<0||to>=next.length)return;[next[index],next[to]]=[next[to],next[index]];update(next);}
  const duration=run.reduce((sum,r)=>sum+(Number(r.durationMin)||0)*(Number(r.repeatCount)||1),0);
  const estimatedDistance=run.reduce((sum,r)=>sum+(Number(r.durationMin)||0)*(Number(r.speedKph)||0)/60*(Number(r.repeatCount)||1),0);
  const bikeDuration=run.reduce((sum,r)=>sum+(Number(r.durationMin)||0)*(Number(r.repeatCount)||1),0);
  const bikeDistance=run.reduce((sum,r)=>sum+(Number(r.durationMin)||0)*(Number(r.speedKph)||0)/60*(Number(r.repeatCount)||1),0);
  const swimDistance=swim.reduce((sum,r)=>sum+(Number(r.repeatCount)||0)*(Number(r.distanceM)||0),0);
  return <div className="workout-builder">
    <form action={workoutAction}>
    <input type="hidden" name="operation" value="saveWorkout"/><input type="hidden" name="week" value={week}/><input type="hidden" name="sessionId" value={sessionId}/><input type="hidden" name="version" value={plan?String(plan.version):""}/><input type="hidden" name="content" value={JSON.stringify(content)}/>
    {(sport==="RUNNING"||sport==="CYCLING")&&<>
      <div className="workout-total"><div><small>مدت کل تقریبی</small><strong>{sport==="RUNNING"?duration:bikeDuration} دقیقه</strong></div><div><small>مسافت محاسباتی</small><strong>{(sport==="RUNNING"?estimatedDistance:bikeDistance).toFixed(2)} km</strong></div></div>
      {run.map((r,i)=><section className="workout-step" key={r.key}>
        <header><strong>{i+1}. {r.name||"مرحله جدید"}</strong><div className="workout-row-actions"><button type="button" aria-label="انتقال به بالا" disabled={!i} onClick={()=>move(run,i,-1,setRun)}>↑</button><button type="button" aria-label="انتقال به پایین" disabled={i===run.length-1} onClick={()=>move(run,i,1,setRun)}>↓</button><button type="button" aria-label="حذف مرحله" disabled={run.length===1} onClick={()=>setRun(old=>old.filter((_,j)=>j!==i))}>×</button></div></header>
        <div className="workout-fields"><label>نام مرحله<input value={r.name} onChange={e=>changeRun(i,"name",e.target.value)} placeholder={sport==="RUNNING"?"Warm-up / Interval / Recovery":"Warm-up / Endurance / Recovery"} maxLength={100}/></label><label>مدت (دقیقه)<input type="number" min="1" max="1440" step="1" inputMode="numeric" value={r.durationMin} onChange={e=>changeRun(i,"durationMin",e.target.value)}/></label><label>سرعت (km/h)<input type="number" min="0.1" max={sport==="RUNNING"?"40":"100"} step="0.1" inputMode="decimal" value={r.speedKph} onChange={e=>changeRun(i,"speedKph",e.target.value)}/></label>{sport==="RUNNING"&&<label className="workout-pace">Pace (min/km)<output>{pace(r.speedKph)}</output></label>}</div>
        <div className="workout-fields workout-fields-secondary"><label>تکرار مرحله<input type="number" min="1" max="100" value={r.repeatCount} onChange={e=>changeRun(i,"repeatCount",e.target.value)}/></label><label>استراحت بین تکرار (ثانیه)<input type="number" min="0" max="7200" value={r.restSeconds} onChange={e=>changeRun(i,"restSeconds",e.target.value)}/></label><label>شدت / Zone <input value={r.intensity} onChange={e=>changeRun(i,"intensity",e.target.value)} placeholder="اختیاری" maxLength={80}/></label></div>
      </section>)}
      <button type="button" className="button compact-add" onClick={()=>setRun(old=>[...old,emptyRun()])}>+ افزودن مرحله</button>
    </>}
    {sport==="SWIMMING"&&<>
      <div className="workout-total"><div><small>مسافت کل</small><strong>{swimDistance.toLocaleString("fa-IR")} متر</strong></div></div>
      {swim.map((r,i)=><section className="workout-step" key={r.key}>
        <header><strong>{i+1}. {r.name||"مرحله جدید"}</strong><div className="workout-row-actions"><button type="button" aria-label="انتقال به بالا" disabled={!i} onClick={()=>move(swim,i,-1,setSwim)}>↑</button><button type="button" aria-label="انتقال به پایین" disabled={i===swim.length-1} onClick={()=>move(swim,i,1,setSwim)}>↓</button><button type="button" aria-label="حذف مرحله" disabled={swim.length===1} onClick={()=>setSwim(old=>old.filter((_,j)=>j!==i))}>×</button></div></header>
        <div className="workout-fields"><label>نام مرحله<input value={r.name} onChange={e=>changeSwim(i,"name",e.target.value)} placeholder="Warm-up / Main set" maxLength={100}/></label><label>تعداد تکرار<input type="number" min="1" max="100" value={r.repeatCount} onChange={e=>changeSwim(i,"repeatCount",e.target.value)}/></label><label>مسافت هر تکرار (متر)<input type="number" min="1" max="10000" value={r.distanceM} onChange={e=>changeSwim(i,"distanceM",e.target.value)}/></label><label>استراحت (ثانیه)<input type="number" min="0" max="7200" value={r.restSeconds} onChange={e=>changeSwim(i,"restSeconds",e.target.value)}/></label><label>نوع شنا<input value={r.stroke} onChange={e=>changeSwim(i,"stroke",e.target.value)} placeholder="Freestyle / Backstroke" maxLength={40}/></label></div>
      </section>)}
      <button type="button" className="button compact-add" onClick={()=>setSwim(old=>[...old,emptySwim()])}>+ افزودن مرحله</button>
    </>}
    {sport==="STRENGTH"&&<>
      {groups.map((g,i)=><section className="workout-step" key={g.key}>
        <header><strong>{i+1}. {g.exercises.length===1?"تک حرکت":g.exercises.length===2?"سوپرست":g.exercises.length===3?"تری‌ست":"Giant Set"}</strong><div className="workout-row-actions"><button type="button" aria-label="انتقال به بالا" disabled={!i} onClick={()=>move(groups,i,-1,setGroups)}>↑</button><button type="button" aria-label="انتقال به پایین" disabled={i===groups.length-1} onClick={()=>move(groups,i,1,setGroups)}>↓</button><button type="button" aria-label="حذف گروه" disabled={groups.length===1} onClick={()=>setGroups(old=>old.filter((_,j)=>j!==i))}>×</button></div></header>
        {g.exercises.map((e,j)=><div className="workout-exercise" key={e.key}><span className="workout-exercise-index">{j+1}</span><label>حرکت<input value={e.name} onChange={event=>changeExercise(i,j,"name",event.target.value)} placeholder="نام حرکت" maxLength={100}/></label><label>تکرار / زمان<input value={e.reps} onChange={event=>changeExercise(i,j,"reps",event.target.value)} placeholder="12 / 45 sec" maxLength={30}/></label><button type="button" aria-label="حذف حرکت" disabled={g.exercises.length===1} onClick={()=>setGroups(old=>old.map((x,k)=>k===i?{...x,exercises:x.exercises.filter((_,l)=>l!==j)}:x))}>×</button></div>)}
        <button type="button" className="button compact-add" onClick={()=>setGroups(old=>old.map((x,k)=>k===i?{...x,exercises:[...x.exercises,{key:key(),name:"",reps:"12"}]}:x))}>+ افزودن حرکت به همین گروه</button>
        <div className="workout-fields workout-fields-secondary"><label>تعداد دور / ست<input type="number" min="1" max="100" value={g.sets} onChange={e=>setGroups(old=>old.map((x,k)=>k===i?{...x,sets:e.target.value}:x))}/></label><label>استراحت پس از گروه (ثانیه)<input type="number" min="0" max="7200" value={g.restSeconds} onChange={e=>setGroups(old=>old.map((x,k)=>k===i?{...x,restSeconds:e.target.value}:x))}/></label></div>
      </section>)}
      <button type="button" className="button compact-add" onClick={()=>setGroups(old=>[...old,emptyGroup()])}>+ افزودن گروه حرکتی</button>
    </>}
    <label className="field workout-notes">توضیحات تکمیلی مربی<textarea name="notes" value={notes} onChange={e=>setNotes(e.target.value)} maxLength={4000} rows={2} placeholder="نکات مهم اجرای تمرین (اختیاری)"/></label>
    <div className="dialog-actions"><button type="button" className="button" onClick={onCancel}>بازگشت</button><Submit>ذخیره برنامه</Submit></div>
    </form>
    {plan&&<form action={workoutAction} className="workout-delete-form" onSubmit={e=>{if(!window.confirm("برنامه تمرینی این فعالیت حذف شود؟"))e.preventDefault();}}><input type="hidden" name="operation" value="deleteWorkout"/><input type="hidden" name="week" value={week}/><input type="hidden" name="sessionId" value={sessionId}/><input type="hidden" name="version" value={String(plan.version)}/><input type="hidden" name="confirmed" value="yes"/><button type="submit" className="button danger subtle">حذف برنامه تمرینی</button></form>}
  </div>;
}
