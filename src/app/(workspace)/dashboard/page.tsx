import { compareMetric } from "../../../features/body/analytics";
import { analyticsAccess } from "../../../features/garmin/access";
import { GarminDashboard } from "../../../features/garmin/dashboard";
import { ActionLink,PageHeading,EmptyState } from "../../../components/ui";
import Link from "next/link";
import { MetricCard } from "../../../features/garmin/display";
import { metric, type Values } from "../../../features/body/fields";
import { today,iso,pretty,countdown,number,diff } from "../../../lib/dates";
import { sharedPage } from "../../../lib/read-shared";
import { withScope } from "../../../lib/domain";
import { splitRaces } from "../../../features/races/service";
export default async function DashboardPage(){
  const now=today(),access=await analyticsAccess();
  const data=await sharedPage(actor=>withScope(actor,async(tx,s)=>{
    const races=await tx.race.findMany({where:{athleteId:s.athleteId},orderBy:[{raceDate:"asc"},{createdAt:"asc"},{id:"asc"}]});
    const body=await tx.bodyAnalysis.findMany({where:{athleteId:s.athleteId},orderBy:[{testDate:"desc"},{testTime:"desc"},{id:"desc"}],take:2});
    return {...splitRaces(races,now),body,garminAthleteId:actor.role==="ATHLETE"?s.athleteId:null};
  }));
  const featured=data.featured;
  return <><PageHeading title="داشبورد" description={pretty(now)}/>
    {access&&<GarminDashboard athleteId={access.athleteId} today={now} activities={access.activities} recovery={access.recovery} healthAccess={access.health} owner={access.owner}/>}
    <div className="two-columns"><section className="panel"><div className="section-header"><h2>آخرین آنالیز بدنی</h2><Link href="/body">جزئیات</Link></div>{data.body[0]?<><p className="metric-note">{pretty(iso(data.body[0].testDate))} · {data.body[0].device}</p><div className="garmin-grid">{[["weight","وزن","kg"],["pbf","چربی بدن","%"],["smm","عضله اسکلتی","kg"]].map(([key,label,unit])=><MetricCard key={key} metric={[label,key,"مقدار گزارش‌شده دستگاه",unit]} value={metric(data.body[0].values as Values,key)} note={(()=>{const [current,previous]=data.body;if(!previous)return "بدون اندازه‌گیری پیشین";const entry=(r:typeof current)=>({...r,testDate:iso(r.testDate),values:r.values as Values});const change=compareMetric(entry(previous),entry(current),key);return change.comparable?change.delta===null?"تغییر قابل محاسبه نیست":"تغییر از تست قبل: "+number(change.delta)+" "+unit:"دستگاه متفاوت؛ بدون مقایسه";})()}/>)}</div></>:<EmptyState title="آنالیز بدنی ثبت نشده" description="اندازه‌گیری جدید را در بخش آنالیز بدنی ثبت کنید."/>}</section>
    <section className="panel hero compact"><div><p className="eyebrow">{data.primary?"هدف اصلی":featured?"نزدیک‌ترین مسابقه":"اهداف مسابقه‌ای"}</p><h2 dir="auto">{featured?.name??"مسیر رسیدن به هدف"}</h2><p className="muted">{featured?pretty(iso(featured.raceDate)):"هنوز مسابقه‌ای ثبت نشده است."}</p><div className="hero-action"><ActionLink href="/races">مشاهده مسابقات</ActionLink></div></div><div className="hero-count"><span>{featured?diff(iso(featured.raceDate),now)===0?"امروز":number(diff(iso(featured.raceDate),now)):"—"}</span><p className="muted">{featured?countdown(iso(featured.raceDate),now)==="امروز"?"روز مسابقه":"روز تا مسابقه":"روز تا مسابقه"}</p></div></section>
    </div>
  </>;
}
