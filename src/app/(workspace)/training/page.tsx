import Link from "next/link";
import { PageHeading,Panel,EmptyState } from "../../../components/ui";
import { FormModal } from "../../../components/mvp-forms";
import { Feedback,TrainingSummary } from "../../../components/mvp-display";
import { plus,iso,pretty,selectedWeek,today,weekStart,weekdays } from "../../../lib/dates";
import { slots } from "../../../lib/options";
import { sharedPage } from "../../../lib/read-shared";
import { readWeek } from "../../../features/training/service";
import { AddTraining,TrainingControls,CopyWeek,TrainingForm } from "../../../features/training/forms";
export default async function TrainingPage({searchParams}:{searchParams:Promise<{week?:string;result?:string}>}){
  const query=await searchParams,now=today(),current=weekStart(now),week=selectedWeek(query.week);
  const data=await sharedPage(async actor=>({rows:await readWeek(actor,week),canEditWorkout:actor.role==="COACH"}));
  const {rows,canEditWorkout}=data;
  const readOnly=week<current;
  const nextCopy=week<current?current:plus(week,7);
  return <><PageHeading title="برنامه تمرینی" description={pretty(week)+" تا "+pretty(plus(week,6))} action={!readOnly&&<FormModal primary label="+ تمرین جدید" title="ثبت جلسه"><TrainingForm week={week} date={week===current?now:week} slot="AM"/></FormModal>}/>
    <Feedback result={query.result}/>
    <Panel><div className="toolbar"><Link className="button" href={"/training?week="+plus(week,-7)}>هفته قبل</Link><Link className="button" href={"/training?week="+current}>هفته جاری</Link><Link className="button" href={"/training?week="+plus(week,7)}>هفته بعد</Link><CopyWeek week={week} destination={nextCopy}/></div>{readOnly&&<p className="feedback warning">این هفته فقط خواندنی است؛ کپی به هفته جاری یا آینده مجاز است.</p>}
      <div className="week-grid">{weekdays.map((name,index)=>{const date=plus(week,index);return <article className={"week-day"+(date===now?" current-day":"")} key={date}><header><h3>{name}</h3><small className="muted">{pretty(date)}</small></header>{(["AM","PM"] as const).map(slot=>{const sessions=rows.filter(r=>iso(r.trainingDate)===date&&r.slot===slot);return <div className="slot" key={slot}><div className="slot-heading"><strong>{slots[slot]}</strong>{!readOnly&&<AddTraining week={week} date={date} slot={slot}/>}</div>{!sessions.length&&<span>بدون برنامه</span>}{sessions.map(row=><div key={row.id}><TrainingSummary row={row} week={week} canEditWorkout={canEditWorkout&&!readOnly}/><TrainingControls row={row} week={week} readOnly={readOnly} destination={readOnly?now:date}/></div>)}</div>})}</article>})}</div>
      {!rows.length&&<div className="hero-action"><EmptyState title="هفته بدون برنامه" description={readOnly?"در این هفته جلسه‌ای ثبت نشده است.":"از دکمه ثبت هر نوبت برای افزودن جلسه استفاده کنید."}/></div>}
    </Panel></>;
}
