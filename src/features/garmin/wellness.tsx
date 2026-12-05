import type { ReactNode } from "react";
import { duration } from "./format";
import { TrainingOverview } from "./training";
import { DateRangeSelector } from "../../components/date-range";
import { resolveAnalyticsRange } from "../../lib/analytics-range";
import Link from "next/link";
import type { GarminRecord } from "@prisma/client";
import { PageHeading, Panel } from "../../components/ui";
import { asDate, diff, iso, number, plus, today } from "../../lib/dates";
import { db } from "../../lib/db";
import { DayLabel, MetricCard, RawFields, Series, StackedSeries, timeLabel, type Point } from "./display";
import { aggregate, at, fitness, health, hrv, list, num, object, sleep, type Metric, type Value } from "./metrics";

export type Search = Record<string, string | string[] | undefined>;
export const param = (query: Search, key: string) => typeof query[key] === "string" ? query[key] : undefined;
const absoluteDate = (value: Value) => {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const timestamp = new Date(typeof value === "number" ? value : /Z$|[+-]\d\d:\d\d$/.test(value) ? value : value + "Z");
  return Number.isFinite(+timestamp) ? timestamp : null;
};

function pointsByDay(from: string, to: string, values: Map<string, number | null>): Point[] {
  return Array.from({ length: diff(to, from) + 1 }, (_, index) => {
    const date = asDate(plus(from, index));
    return { x: +date, label: new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      timeZone: "UTC", dateStyle: "medium",
    }).format(date), y: values.get(iso(date)) ?? null };
  });
}
function localValues(rows: GarminRecord[], key: string) {
  return new Map(rows.filter(r => r.date).map(r => [iso(r.date!), num(at(r.data, key))]));
}
function samplePoints(rows: Value[], timestamp: (row: Value) => Value, reading: (row: Value) => Value): Point[] {
  return rows.flatMap(row => {
    const time = absoluteDate(timestamp(row));
    return time ? [{ x: +time, label: timeLabel(time), y: num(reading(row)) }] : [];
  }).sort((a, b) => a.x - b.x);
}
export function heartPoints(data: Value) {
  const descriptors = list(at(data, "heartRateValueDescriptors"));
  const time = num(at(descriptors.find(item => at(item, "key") === "timestamp"), "index"));
  const heart = num(at(descriptors.find(item => at(item, "key") === "heartrate"), "index"));
  return time === null || heart === null ? [] : samplePoints(list(at(data, "heartRateValues")), row => list(row)[time], row => list(row)[heart]);
}

export const resolveRange = resolveAnalyticsRange;

function Distribution({ title, items, donut = false }: { title: string; items: [Metric, number | null][]; donut?: boolean }) {
  const present = items.filter((item): item is [Metric, number] => item[1] !== null);
  const sum = present.reduce((n, [, value]) => n + value, 0);
  if (!present.length) return null;
  const colors = ["#f3a252", "#818cf8", "#84cc96", "#f472b6", "#7dd3fc", "#a3a3a3"];
  const segments = present.map(([metric, value], index) => {
    const start = present.slice(0, index).reduce((n, [, v]) => n + v, 0) / (sum || 1) * 100;
    return { metric, value, start, end: start + value / (sum || 1) * 100, color: colors[index % colors.length] };
  });
  return <section className="panel"><h3>{title}</h3>{present.length<items.length&&<p className="metric-note">توزیع فقط از اجزای ثبت‌شده است؛ بعضی اجزا در دسترس نیستند.</p>}
    {sum > 0 && (donut ? <div className="garmin-donut" aria-hidden="true" style={{
      background: "conic-gradient(" + segments.map(s => s.color + " " + s.start + "% " + s.end + "%").join(",") + ")",
    }}/> : <div className="garmin-stack" aria-hidden="true">{segments.map(s =>
      <span key={s.metric[1]} style={{ width: (s.end - s.start) + "%", background: s.color }}/>)}</div>)}
    <ul className="garmin-legend">{segments.map(s => <li key={s.metric[1]}><span style={{ background: s.color }}/>{s.metric[0]} <bdi>{s.metric[3] === "s" ? duration(s.value) : number(s.value)} {s.metric[3] === "s" ? "hh:mm:ss" : s.metric[3]}</bdi></li>)}</ul>
  </section>;
}

async function dataStatus(athleteId: string, datasets: string[]) {
  const [connection, jobs] = await Promise.all([
    db.garminConnection.findUnique({ where: { athleteId } }),
    db.garminJob.findMany({ where: { athleteId, subject: "", dataset: { in: datasets } } }),
  ]);
  if (!connection?.enabled) return "همگام‌سازی گارمین غیرفعال است.";
  if (!connection.validatedAt) return "اتصال گارمین هنوز اعتبارسنجی نشده است.";
  const timed = jobs.flatMap(job => job.lastSuccess ? [job.lastSuccess] : []);
  const latest = timed.sort((a, b) => +b - +a)[0];
  const errors = jobs.some(job => job.lastError) ? " بخشی از همگام‌سازی نیاز به بررسی دارد." : "";
  const interval = Number(process.env.GARMIN_SYNC_INTERVAL_MINUTES || 60);
  const stale = latest && Date.now() - +latest > interval * 2 * 60_000 ? " داده‌ها ممکن است قدیمی باشند." : "";
  return (latest ? "آخرین دریافت بخش " + timeLabel(latest) : "هنوز داده‌ای دریافت نشده است.") + stale + errors;
}

export async function WellnessPage({ athleteId, section, query, allowRaw = true, selected, navigation }: { athleteId: string; section: "health" | "recovery" | "fitness"; query: Search; allowRaw?: boolean; selected?: string; navigation?: ReactNode }) {
  if (selected && !query.range) query = { ...query, range: "month" };
  const { from, to, range, anchor } = resolveRange(query, section);
  const hrvTab = param(query, "tab") === "hrv";
  const primary = section === "recovery" ? hrvTab ? "hrv" : "sleep" : section;
  const datasets = section === "health" ? ["health", "heart"] : section === "fitness" ? ["fitness", "detail"] : [primary];
  const [rows, status] = await Promise.all([
    db.garminRecord.findMany({
      where: { athleteId, dataset: { in: datasets }, date: { gte: asDate(from), lte: asDate(to) },
        ...(section === "fitness" ? { OR: [{ dataset: "fitness" }, { dataset: "detail", data: {
          path: ["summaryDTO", "lactateThresholdHeartRate"], not: 0, gt: 0,
        } }] } : {}) },
      orderBy: [{ date: "asc" }, { occurredAt: "asc" }, { sourceKey: "asc" }],
    }),
    allowRaw ? dataStatus(athleteId, [primary]) : Promise.resolve("نمای خواندنی اشتراک‌گذاری‌شده"),
  ]);
  const title = section === "fitness"
    ? selected === "load" ? "حجم و بار تمرین" : selected && Object.hasOwn(fitness, selected) ? fitness[selected as keyof typeof fitness][0] : "عملکرد ورزشی"
    : selected ? "سلامت و ریکاوری" : section === "health" ? "سلامت روزانه" : "خواب و ریکاوری";
  return <><PageHeading title={title} description="مشاهده روند اندازه‌گیری‌های ثبت‌شده"/>{navigation}
    {section === "recovery" && !selected && <nav className="garmin-tabs" aria-label="خواب و HRV">
      <Link className="button" aria-current={!hrvTab ? "page" : undefined} href={"?" + new URLSearchParams({range, from:anchor, to, tab:"sleep"})}>خواب</Link>
      <Link className="button" aria-current={hrvTab ? "page" : undefined} href={"?" + new URLSearchParams({range, from:anchor, to, tab:"hrv"})}>تغییرپذیری ضربان (HRV)</Link>
    </nav>}
    {selected !== "sleep" && <DateRangeSelector query={query} section={section}/>}
    <p className="muted"><DayLabel value={from}/> تا <DayLabel value={to}/> · {status}</p>
    {section === "health" && to === today() && <p className="muted">روز جاری هنوز کامل نشده است.</p>}
    {!rows.length && <p className="panel">در بازه انتخاب‌شده داده‌ای ثبت نشده است.</p>}
    {section === "health" && <HealthView rows={rows} from={from} to={to} selected={selected}/>}
    {section === "recovery" && (hrvTab ? <HrvView rows={rows} from={from} to={to}/> :
      <SleepView rows={rows} from={from} to={to} allowRaw={allowRaw}
        rangeControl={selected === "sleep" ? <DateRangeSelector query={query} section={section}/> : undefined}/>)}
    {section === "fitness" && <>{selected !== "load" && <FitnessView rows={rows} selected={selected}/>}
      {(!selected || selected === "load") && <TrainingOverview athleteId={athleteId} from={from} to={to}/>}</>}
  </>;
}

function HealthView({ rows, from, to, selected }: { rows: GarminRecord[]; from: string; to: string; selected?: string }) {
  const summaries = rows.filter(row => row.dataset === "health");
  const hearts = rows.filter(row => row.dataset === "heart");
  const seriesByDate = new Map(hearts.filter(row => row.date).map(row => [iso(row.date!), heartPoints(row.data)]));
  const groups = [
    ["energy", "انرژی", /Kilocalories$/], ["heart", "ضربان قلب", /HeartRate$/],
    ["stress", "استرس", /Stress/], ["movement", "تحرک روزانه", /totalSteps/], ["respiration", "تنفس", /Respiration/],
  ] as const;
  const visible = groups.filter(([id]) => !selected || id === selected);
  const keys = (Object.entries(health) as [keyof typeof health, Metric][]).filter(([key]) =>
    visible.some(([, , pattern]) => pattern.test(key)));
  function values(key: keyof typeof health) {
    if (key !== "averageHeartRate") {
      const fallback = ["maxHeartRate", "minHeartRate", "restingHeartRate"].includes(key) ? localValues(hearts, key) : new Map<string, number | null>();
      return new Map([...fallback, ...[...localValues(summaries, key)].filter(([, value]) => value !== null)]);
    }
    return new Map([...seriesByDate].map(([day, points]) => [day, aggregate(health.averageHeartRate, points.map(p => p.y))]));
  }
  const metrics = keys.map(([key, metric]) => {
    const data = values(key);
    return { key, metric, data, value: aggregate(metric, [...data.values()]), coverage: [...data.values()].filter(v => v !== null).length };
  });
  const distribution = (match: RegExp): [Metric, number | null][] =>
    metrics.filter(({ key }) => match.test(key)).map(({ metric, value }) => [metric, value]);
  const stacks = (pattern: RegExp) => metrics.filter(({ key }) => pattern.test(key))
    .map(({ metric, data }) => ({ metric, points: pointsByDay(from, to, data) }));
  if (selected && !metrics.some(m => m.value !== null) && ![...seriesByDate.values()].some(p => p.length && selected === "heart")) {
    return <p className="panel">در بازه انتخاب‌شده اندازه‌گیری ثبت نشده است.</p>;
  }
  return <>{visible.map(([,title,pattern])=>{
    const present=metrics.filter(({key,value})=>pattern.test(key)&&value!==null);
    if(!present.length)return null;
    return <section key={title}><h2 className="section-header">{title}</h2><div className="garmin-grid">{present.filter(({key})=>!/StressDuration$|^(activeKilocalories|bmrKilocalories)$/.test(key)).map(({key,metric,value,coverage})=><MetricCard key={key} metric={metric} value={value} note={number(coverage)+" از "+number(diff(to,from)+1)+" روز · "+(metric[4]==="sum"?"جمع روزهای موجود":"شاخص روزهای موجود")}/>)}</div>
      {title==="انرژی"&&<Distribution title="فعالیت و استراحت" items={distribution(/^(activeKilocalories|bmrKilocalories)$/)} donut/>}
      {title==="استرس"&&<Distribution title="زمان سطوح استرس" items={distribution(/StressDuration$/)}/>}
    </section>;
  })}
    {from === to ? (!selected || selected === "heart") && <Series metric={["روند ضربان قلب", "Heart Rate Timeline", "تغییرات ضربان قلب در ساعات شبانه‌روز", "bpm"]} points={seriesByDate.get(from) ?? []}/> :
      <><div className="garmin-grid">
        {stacks(/^(activeKilocalories|bmrKilocalories)$/).some(s => s.points.some(p => p.y !== null)) &&
          <StackedSeries title="ترکیب روزانه انرژی" series={stacks(/^(activeKilocalories|bmrKilocalories)$/)}/>}
        {stacks(/StressDuration$/).some(s => s.points.some(p => p.y !== null)) &&
          <StackedSeries title="مدت روزانه سطوح استرس" series={stacks(/StressDuration$/)}/>}
      </div><div className="garmin-grid">{metrics.filter(({ key,value }) => value !== null && !/^(activeKilocalories|bmrKilocalories)$|StressDuration$/.test(key))
        .map(({ key, metric, data }) => <Series key={key} metric={metric}
          points={pointsByDay(from, to, data)} bars={metric[4] === "sum"}/>)}</div></>}
  </>;
}

function SleepView({ rows, from, to, allowRaw, rangeControl }: {
  rows: GarminRecord[]; from: string; to: string; allowRaw: boolean; rangeControl?: ReactNode;
}) {
  const latest = rows.at(-1);
  const stage = Object.entries(sleep).filter(([key]) => /^(deep|light|rem|awake|unmeasurable)SleepSeconds$/.test(key));
  const mainKey = "sleepScores.overall.value";
  const score = num(at(latest?.data, mainKey)), seconds = num(at(latest?.data, "sleepTimeSeconds"));
  const showSummary = Boolean(rangeControl);
  const full = <>{!showSummary && latest && <p className="muted">آخرین شب در بازه · {latest.date && <DayLabel value={iso(latest.date)}/>}</p>}
    <div className="garmin-grid">{Object.entries(sleep).filter(([key]) => at(latest?.data,key) != null &&
      !(showSummary && (key === mainKey || key === "sleepTimeSeconds")) &&
      !/^(deep|light|rem|awake|unmeasurable)SleepSeconds$/.test(key)).map(([key, metric]) => {
      const field = at(latest?.data, key);
      const timestamp = key.endsWith("TimestampGMT") ? absoluteDate(field) : null;
      return <MetricCard key={key} metric={metric} value={timestamp ? timeLabel(timestamp) : field}
        note={timestamp ? "تهران · مقدار محلی گارمین در اطلاعات کامل موجود است." : undefined}/>;
    })}</div>
    <Distribution title="مدت مراحل آخرین شب" items={stage.map(([key, metric]) => [metric, num(at(latest?.data, key))])}/>
    <p className="muted">زمان دقیق هر مرحله خواب در قرارداد عمومی گارمین مشخص نشده است.</p>
    {from !== to && <div className="garmin-grid">
      <StackedSeries title="مدت مراحل خواب در شب‌های دوره" series={stage.map(([key, metric]) =>
        ({ metric, points: pointsByDay(from, to, localValues(rows, key)) }))}/>
      {Object.entries(sleep).filter(([key]) => (!showSummary || key !== mainKey) &&
        /^(sleepTimeSeconds|napTimeSeconds|avgHeartRate|averageRespirationValue)$|^sleepScores/.test(key)).map(([key, metric]) =>
        <Series key={key} metric={metric} points={pointsByDay(from, to, localValues(rows, key))} bars={key.endsWith("Seconds")}/>)}
    </div>}
    {allowRaw && rows.length > 0 && <details className="panel"><summary>اطلاعات کامل شب‌ها</summary>{rows.map(row =>
      <details key={row.sourceKey}><summary>{row.date && <DayLabel value={iso(row.date)}/>}</summary>
        <RawFields data={row.data} known={sleep}/>
      </details>)}</details>}
  </>;
  if (!showSummary) return full;
  const scorePoints = pointsByDay(from, to, localValues(rows, mainKey));
  return <><Panel title="خواب" className="v3-specialist">
    <strong className="v3-value"><bdi>{score === null ? "—" : number(score)}</bdi>{score !== null && <small>/100</small>}</strong>
    <p className="muted">{seconds === null ? "مدت خواب ثبت نشده است" : <>مدت خواب <bdi>{duration(seconds)}</bdi></>}
      {latest?.date && <> · گارمین · <DayLabel value={iso(latest.date)}/></>}</p>
    {rangeControl}
    {scorePoints.some(point => point.y !== null) && <Series metric={sleep[mainKey]} points={scorePoints}/>}
  </Panel>
    {rows.length > 0 && <details className="panel v3-detail-disclosure"><summary>مراحل خواب و سایر اندازه‌گیری‌ها</summary>{full}</details>}
  </>;
}

function HrvView({ rows, from, to }: { rows: GarminRecord[]; from: string; to: string }) {
  const latest = rows.at(-1);
  const timestamp = (row: Value) => at(row, "readingTimeGMT");
  const value = (row: Value) => at(row, "hrvValue");
  return <>{latest?.date && <p className="muted">آخرین شب در بازه · <DayLabel value={iso(latest.date)}/></p>}
    <div className="garmin-grid">{Object.entries(hrv).filter(([key]) => at(latest?.data,key) != null).map(([key, metric]) => <MetricCard key={key} metric={metric} value={at(latest?.data, key)}/>)}</div>
    {latest && (num(at(latest.data, "hrvSummary.baseline.balancedLow")) === null ||
      num(at(latest.data, "hrvSummary.baseline.balancedUpper")) === null) && <p className="muted">محدوده پایه شخصی ثبت نشده است.</p>}
    <Series area metric={["روند شبانه HRV", "HRV Timeline", "تغییرات HRV در شب منتخب", "ms"]}
      points={samplePoints(list(at(latest?.data, "hrvReadings")), timestamp, value)}/>
    {from !== to && <Series metric={hrv["hrvSummary.lastNightAvg"]}
      points={pointsByDay(from, to, localValues(rows, "hrvSummary.lastNightAvg"))}
      overlay={{
        weekly: pointsByDay(from, to, localValues(rows, "hrvSummary.weeklyAvg")),
        lower: pointsByDay(from, to, localValues(rows, "hrvSummary.baseline.balancedLow")),
        upper: pointsByDay(from, to, localValues(rows, "hrvSummary.baseline.balancedUpper")),
      }}/>}
  </>;
}

function FitnessView({ rows, selected }: { rows: GarminRecord[]; selected?: string }) {
  return <div className="garmin-grid">{Object.entries(fitness).filter(([sport]) => !selected || selected === sport).map(([sport, metric]) => {
    const observations = rows.filter(row => sport === "threshold" ? row.dataset === "detail" : row.sourceKey.startsWith(sport + ":"))
      .flatMap(row => {
        const value = sport === "threshold" ? num(at(row.data, "summaryDTO.lactateThresholdHeartRate")) :
          num(at(row.data, "vo2MaxPreciseValue")) ?? num(at(row.data, "vo2MaxValue"));
        return row.date && value !== null ? [{ row, value }] : [];
      });
    const latest = observations.at(-1), previous = observations.at(-2);
    return <div key={sport}><MetricCard metric={metric} value={latest?.value} note={latest?.row.date ?
      "تاریخ مشاهده " + timeLabel(latest.row.date).split("،")[0] +
      (previous ? " · تغییر نسبت به مشاهده قبل " + number(latest.value - previous.value) + " " + metric[3] : "") :
      "مشاهده‌ای از این شاخص در بازه انتخاب‌شده دریافت نشده است."}/>
      <Series metric={metric} points={observations.map(({ row, value }) => ({
        x: +(row.occurredAt ?? row.date!), label: iso(row.date!), y: value,
      })).sort((a, b) => a.x - b.x)}/>
    </div>;
  })}</div>;
}

export function rawSummary(data: Value) { return object(at(data, "summaryDTO")); }
