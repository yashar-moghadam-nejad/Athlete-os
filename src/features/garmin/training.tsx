import { rangeTooDense } from "./analytics-budget";
import { readTrainingVolume } from "./activity-read";
import type { AnalyticsAccess } from "./access";
import { asDate, iso, number, plus, pretty, today } from "../../lib/dates";
import { Panel } from "../../components/ui";
import { duration, sportName } from "./format";
import { StackedSeries, Series } from "./display";
import { at, num } from "./metrics";
import type { Metric } from "./metrics";

export async function TrainingOverview({ access, from, to, comparison = false }: { access: AnalyticsAccess; from: string; to: string; comparison?: boolean }) {
  const volume = await readTrainingVolume(access, from, to, comparison);
  if (!volume) return <p className="feedback warning" role="alert">{rangeTooDense}</p>;
  const { days, previousFrom, previousTo, current, daily, summary, previousDuration, previousWeekDuration } = volume;
  const { duration: seconds, sports } = summary, before = previousDuration;
  const series = sports.map(({ group }) => ({
    metric: [sportName(group), group, "مدت ثبت‌شده جلسات مستقل؛ بخش‌های فرزند دوباره شمرده نمی‌شوند", "s"] as Metric,
    points: Array.from({ length: days }, (_, i) => {
      const date = plus(from, i);
      return { x: +asDate(date), label: pretty(date), y: daily.get(group)?.get(date) ?? null };
    }),
  }));
  return <section><div className="section-header"><h2>{comparison?"تمرین این هفته":"حجم تمرین"}</h2><span className="metric-note">تحلیل از جلسات ثبت‌شده</span></div>
    <Panel><div className="activity-metrics"><span><small>مدت ثبت‌شده</small><bdi>{duration(seconds)}</bdi></span><span><small>جلسه مستقل</small>{number(current.length)}</span>{<span><small>{comparison?"همین روزهای هفته قبل":"بازه هم‌طول قبلی"}</small><bdi>{duration(before)}</bdi></span>}{seconds!==null&&before!==null&&<span><small>اختلاف زمان با بازه هم‌طول</small><bdi>{seconds>=before?"+":"−"}{duration(Math.abs(seconds-before))}</bdi></span>}</div>
      <p className="metric-note">{pretty(from)} تا {pretty(to)}{to===today()?" · دوره جاری ناقص است":""} · نبود رکورد به معنی صفر تمرین نیست؛ تاریخچه ممکن است کامل نباشد.</p>
      {comparison&&<p className="metric-note">مقایسه با {pretty(previousFrom)} تا {pretty(previousTo)}؛ بر پایه جلسات موجود، بدون فرض کامل بودن پوشش.</p>}
      {comparison&&<p className="metric-note">کل هفته قبل (جلسات موجود): <bdi>{duration(previousWeekDuration)}</bdi> · این عدد با هفته جاری ناقص مقایسه نشده است.</p>}
    </Panel>
    {current.length>0&&<><StackedSeries title="توزیع روزانه تمرین به تفکیک ورزش" series={series}/><details className="panel"><summary>جزئیات زمان و مسافت هر ورزش</summary><div className="garmin-table" tabIndex={0} role="region" aria-label="جدول داده‌ها"><table><thead><tr><th>ورزش</th><th>جلسه</th><th>مدت</th><th>مسافت ثبت‌شده</th></tr></thead><tbody>{sports.map(({group,count,duration:seconds,distance})=><tr key={group}><th>{sportName(group)}</th><td>{number(count)}</td><td><bdi>{duration(seconds)}</bdi></td><td><bdi>{distance===null?"—":number(distance/(group==="swimming"?1:1000))+(group==="swimming"?" m":" km")}</bdi></td></tr>)}</tbody></table></div></details></>}
    {!comparison&&<div className="chart-grid">{[["activityTrainingLoad","بار تمرین ثبت‌شده"],["trainingEffect","اثر هوازی ثبت‌شده"],["anaerobicTrainingEffect","اثر بی‌هوازی ثبت‌شده"]].map(([key,title])=><Series key={key} metric={[title,key,"مقادیر مستقیم گارمین؛ بارهای متفاوت با هم جمع نمی‌شوند","",]} points={current.filter(r=>r.date).map(r=>({x:+(r.occurredAt??r.date!),label:pretty(iso(r.date!)),y:num(at(r.data,key))})).sort((a,b)=>a.x-b.x)}/>)}</div>}
  </section>;
}
