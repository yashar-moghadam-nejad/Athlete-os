import { GarminDashboard } from "../../../features/garmin/dashboard";
import { ActionLink,PageHeading,Panel,EmptyState } from "../../../components/ui";
import { RaceSummary } from "../../../components/mvp-display";
import { today,iso,pretty,countdown,number,diff } from "../../../lib/dates";
import { sharedPage } from "../../../lib/read-shared";
import { withScope } from "../../../lib/domain";
import { splitRaces } from "../../../features/races/service";
export default async function DashboardPage(){
  const now=today();
  const data=await sharedPage(actor=>withScope(actor,async(tx,s)=>{
    const races=await tx.race.findMany({where:{athleteId:s.athleteId},orderBy:[{raceDate:"asc"},{createdAt:"asc"},{id:"asc"}]});
    return {...splitRaces(races,now),garminAthleteId:actor.role==="ATHLETE"?s.athleteId:null};
  }));
  const featured=data.featured;
  return <><PageHeading title="داشبورد" description={pretty(now)}/>
    <section className="panel hero"><div><p className="eyebrow">{data.primary?"هدف اصلی":featured?"نزدیک‌ترین مسابقه":"اهداف مسابقه‌ای"}</p><h2 dir="auto">{featured?.name??"مسیر رسیدن به هدف"}</h2><p className="muted">{featured?pretty(iso(featured.raceDate)):"هنوز مسابقه‌ای ثبت نشده است."}</p><div className="hero-action"><ActionLink href="/races">مشاهده مسابقات</ActionLink></div></div><div className="hero-count"><span>{featured?diff(iso(featured.raceDate),now)===0?"امروز":number(diff(iso(featured.raceDate),now)):"—"}</span><p className="muted">{featured?countdown(iso(featured.raceDate),now)==="امروز"?"روز مسابقه":"روز تا مسابقه":"روز تا مسابقه"}</p></div></section>
    {data.garminAthleteId&&<GarminDashboard athleteId={data.garminAthleteId} today={now}/>}
    <Panel title="مسابقات پیش رو">{data.active.length?data.active.map(race=><RaceSummary key={race.id} race={race} now={now}/>):<EmptyState title="مسابقه‌ای ثبت نشده" description="از صفحه مسابقات یک هدف تعریف کنید."/>}<div className="hero-action"><ActionLink href="/races">همه مسابقات</ActionLink></div></Panel>
  </>;
}
