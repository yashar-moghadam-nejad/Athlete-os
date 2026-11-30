import { ActionLink,PageHeading,Panel,EmptyState } from "../../../components/ui";
import { TrainingSummary,RaceSummary } from "../../../components/mvp-display";
import { today,weekStart,plus,iso,pretty,weekdays,countdown,number,diff } from "../../../lib/dates";
import { slots } from "../../../lib/options";
import { sharedPage } from "../../../lib/read-shared";
import { withScope } from "../../../lib/domain";
import { splitRaces } from "../../../features/races/service";
export default async function DashboardPage(){
  const now=today(),week=weekStart(now);
  const data=await sharedPage(actor=>withScope(actor,async(tx,s)=>{
    const [training,races]=await Promise.all([tx.trainingSession.findMany({where:{athleteId:s.athleteId,trainingDate:{gte:new Date(week+"T00:00:00Z"),lte:new Date(plus(week,6)+"T00:00:00Z")}},orderBy:[{trainingDate:"asc"},{slot:"asc"},{createdAt:"asc"},{id:"asc"}],include:{workoutPlan:true}}),tx.race.findMany({where:{athleteId:s.athleteId},orderBy:[{raceDate:"asc"},{createdAt:"asc"},{id:"asc"}]})]);
    return {training,...splitRaces(races,now),canEditWorkout:actor.role==="COACH"};
  }));
  const featured=data.featured,dayRows=data.training.filter(r=>iso(r.trainingDate)===now);
  return <><PageHeading title="داشبورد" description={pretty(now)}/>
    <section className="panel hero"><div><p className="eyebrow">{data.primary?"هدف اصلی":featured?"نزدیک‌ترین مسابقه":"اهداف مسابقه‌ای"}</p><h2 dir="auto">{featured?.name??"مسیر رسیدن به هدف"}</h2><p className="muted">{featured?pretty(iso(featured.raceDate)):"هنوز مسابقه‌ای ثبت نشده است."}</p><div className="hero-action"><ActionLink href="/races">مشاهده مسابقات</ActionLink></div></div><div className="hero-count"><span>{featured?diff(iso(featured.raceDate),now)===0?"امروز":number(diff(iso(featured.raceDate),now)):"—"}</span><p className="muted">{featured?countdown(iso(featured.raceDate),now)==="امروز"?"روز مسابقه":"روز تا مسابقه":"روز تا مسابقه"}</p></div></section>
    <div className="two-columns"><Panel title="تمرینات امروز">{(["AM","PM"] as const).map(slot=><div className="dashboard-slot" key={slot}><h3>{slots[slot]}</h3>{dayRows.filter(r=>r.slot===slot).map(row=><TrainingSummary key={row.id} row={row} week={week} canEditWorkout={data.canEditWorkout}/>)}{!dayRows.some(r=>r.slot===slot)&&<p className="muted">بدون برنامه</p>}</div>)}<div className="hero-action"><ActionLink href={"/training?week="+week}>برنامه تمرینی</ActionLink></div></Panel>
    <Panel title="مسابقات پیش رو">{data.active.length?data.active.map(race=><RaceSummary key={race.id} race={race} now={now}/>):<EmptyState title="مسابقه‌ای ثبت نشده" description="از صفحه مسابقات یک هدف تعریف کنید."/>}<div className="hero-action"><ActionLink href="/races">همه مسابقات</ActionLink></div></Panel></div>
    <Panel title="هفته جاری"><div className="week-grid">{weekdays.map((day,i)=>{const date=plus(week,i);return <article key={date} className={"week-day"+(date===now?" current-day":"")}><header><h3>{day}</h3><small className="muted">{pretty(date)}</small></header>{(["AM","PM"] as const).map(slot=><div className="slot" key={slot}><strong>{slots[slot]}</strong>{data.training.filter(r=>iso(r.trainingDate)===date&&r.slot===slot).map(row=><TrainingSummary key={row.id} row={row} week={week} canEditWorkout={data.canEditWorkout}/>)}{!data.training.some(r=>iso(r.trainingDate)===date&&r.slot===slot)&&<span>بدون برنامه</span>}</div>)}</article>})}</div><div className="hero-action"><ActionLink href={"/training?week="+week}>تقویم کامل</ActionLink></div></Panel>
  </>;
}
