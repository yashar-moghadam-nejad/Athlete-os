import { Sparkline } from "../../components/sparkline";
import Link from "next/link";
import { asDate, iso, plus, weekStart, number, pretty } from "../../lib/dates";
import { db } from "../../lib/db";
import { ActivityLink } from "./activities";
import { MetricCard, Series } from "./display";
import { at, health, hrv, sleep, fitness, num, type Metric } from "./metrics";
import { TrainingOverview } from "./training";
import { SyncStatus } from "./sync-status";

export async function GarminDashboard({ athleteId, today, activities = true, recovery = true, healthAccess = true, owner = true }: { athleteId:string; today:string; activities?:boolean; recovery?:boolean; healthAccess?:boolean; owner?:boolean }) {
  const datasets=[...(healthAccess?["health"]:[]),...(recovery?["sleep","hrv"]:[])];
  const [rows,recent,performance]=await Promise.all([
    db.garminRecord.findMany({where:{athleteId,dataset:{in:datasets},date:{gte:asDate(plus(today,-14)),lte:asDate(today)}},orderBy:[{date:"asc"},{sourceKey:"asc"}]}),
    activities?db.garminRecord.findMany({where:{athleteId,dataset:"activity",parentId:null},orderBy:[{occurredAt:{sort:"desc",nulls:"last"}},{date:{sort:"desc",nulls:"last"}},{sourceKey:"desc"}],take:3}):[],
    activities?Promise.all(["generic","cycling","threshold"].map(kind=>db.garminRecord.findMany({where:{athleteId,...(kind==="threshold"?{dataset:"detail",data:{path:["summaryDTO","lactateThresholdHeartRate"],gt:0}}:{dataset:"fitness",sourceKey:{startsWith:kind+":"}})},orderBy:[{date:{sort:"desc",nulls:"last"}},{sourceKey:"desc"}],take:30}))).then(groups=>groups.flat()):[],
  ]);
  const specs:[string,string,Metric,string][]=[...(recovery?[["sleep","sleepScores.overall.value",sleep["sleepScores.overall.value"],"/recovery"],["hrv","hrvSummary.lastNightAvg",hrv["hrvSummary.lastNightAvg"],"/recovery?tab=hrv"]] as [string,string,Metric,string][]:[]),...(healthAccess?[["health","restingHeartRate",health.restingHeartRate,"/health"],["health","totalKilocalories",health.totalKilocalories,"/health"]] as [string,string,Metric,string][]:[])];
  return <>{specs.length>0&&<><div className="section-header"><h2>وضعیت امروز</h2><span className="metric-note">{pretty(today)} · تهران</span></div><div className="garmin-grid">{specs.map(([dataset,key,metric,href])=>{
    const matching=rows.filter(r=>r.dataset===dataset),current=matching.findLast(r=>r.date&&iso(r.date)===today),value=num(at(current?.data,key));
    const baseline=matching.filter(r=>r.date&&iso(r.date)<today).flatMap(r=>{const n=num(at(r.data,key));return n===null?[]:[n];});
    const comparison=key!=="totalKilocalories"&&value!==null&&baseline.length>=3 ? ` · اختلاف با میانگین ${number(baseline.length)} روز موجود: ${(value-baseline.reduce((a,b)=>a+b,0)/baseline.length).toLocaleString("fa-IR",{maximumFractionDigits:1})} ${metric[3]}` : "";
    return <div key={key}><MetricCard metric={metric} value={value} note={(current?"تاریخ مشاهده: "+pretty(today):"هنوز داده امروز دریافت نشده")+comparison}/><Sparkline label={metric[0]} points={Array.from({length:14},(_,i)=>{const date=plus(today,i-13),record=matching.find(r=>r.date&&iso(r.date)===date);return {x:i,label:date,y:num(at(record?.data,key))};})}/><Link className="metric-note" href={href}>مشاهده روند</Link></div>;
  })}</div></>}
    {owner&&<SyncStatus athleteId={athleteId}/>}
    {activities&&<><div className="overview-columns"><TrainingOverview athleteId={athleteId} from={weekStart(today)} to={today} comparison/>
    <section><div className="section-header"><h2>فعالیت‌های اخیر</h2><Link href="/activities">همه فعالیت‌ها</Link></div>{recent.length?recent.map(row=><ActivityLink key={row.sourceKey} row={row}/>):<p className="panel muted">هنوز فعالیتی در داده‌های محلی موجود نیست.</p>}</section></div>
    <div className="section-header"><h2>عملکرد ورزشی</h2><Link href="/performance">روندهای عملکرد</Link></div><div className="garmin-grid">{Object.entries(fitness).map(([key,metric])=>{
      const valid=performance.filter(r=>key==="threshold"?r.dataset==="detail":r.sourceKey.startsWith(key+":")).flatMap(r=>{const value=key==="threshold"?num(at(r.data,"summaryDTO.lactateThresholdHeartRate")):num(at(r.data,"vo2MaxPreciseValue"))??num(at(r.data,"vo2MaxValue"));return value===null||!r.date?[]:[{r,value}];});
      const latest=valid[0];return <div key={key}><MetricCard metric={metric} value={latest?.value} note={latest?.r.date?"تاریخ مشاهده: "+pretty(iso(latest.r.date)):"مشاهده‌ای دریافت نشده"}/>{valid.length>1&&<details><summary>روند اخیر</summary><Series metric={metric} points={valid.slice(0,30).reverse().map(({r,value})=>({x:+r.date!,label:iso(r.date!),y:value}))}/></details>}</div>;
    })}</div></>}
  </>;
}
