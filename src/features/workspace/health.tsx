import Link from "next/link";
import { asDate, diff, iso, number, pretty, today } from "../../lib/dates";
import { db } from "../../lib/db";
import { duration } from "../garmin/format";
import { at, num } from "../garmin/metrics";
import { SummaryCard } from "./cards";

export const healthMetrics = [
  { id: "sleep", title: "امتیاز خواب", dataset: "sleep", key: "sleepScores.overall.value", unit: "/100", icon: "recovery" },
  { id: "hrv", title: "HRV", dataset: "hrv", key: "hrvSummary.lastNightAvg", unit: "ms", icon: "activities" },
  { id: "heart", title: "ضربان قلب استراحت", dataset: "health", key: "restingHeartRate", unit: "bpm", icon: "health" },
  { id: "energy", title: "کل کالری مصرفی", dataset: "health", key: "totalKilocalories", unit: "kcal", icon: "activities" },
  { id: "stress", title: "میانگین استرس", dataset: "health", key: "averageStressLevel", unit: "/100", icon: "health" },
  { id: "respiration", title: "نرخ تنفس بیداری", dataset: "health", key: "avgWakingRespirationValue", unit: "brpm", icon: "health" },
  { id: "movement", title: "تعداد قدم‌ها", dataset: "health", key: "totalSteps", unit: "", icon: "running" },
] as const;

const metricTabs = { sleep: "خواب", hrv: "HRV", heart: "ضربان", energy: "انرژی", stress: "استرس", respiration: "تنفس", movement: "تحرک" };
type ConditionAccess = { athleteId: string; health: boolean; recovery: boolean };

export function HealthTabs({ access, selected, range }: { access: ConditionAccess; selected?: string; range?: string }) {
  return <nav className="garmin-tabs v3-chips" aria-label="شاخص‌های سلامت و ریکاوری">
    <Link className="button" href="/health" prefetch={false} aria-current={selected ? undefined : "page"}>خلاصه</Link>
    {healthMetrics.filter(m => access[metricArea(m.dataset)]).map(m => <Link className="button" key={m.id}
      href={"/health/" + m.id + (range ? "?" + range : "")} prefetch={false}
      aria-current={m.id === selected ? "page" : undefined}>{metricTabs[m.id]}</Link>)}
  </nav>;
}

export const metricArea = (dataset: string): "health" | "recovery" => dataset === "health" ? "health" : "recovery";

export async function ConditionCards({ access, briefing = false }: {
  access: ConditionAccess; briefing?: boolean;
}) {
  const day = today();
  const metrics = healthMetrics.filter(m => access[metricArea(m.dataset)] &&
    (!briefing || ["sleep", "hrv", "heart", "stress"].includes(m.id)));
  const cards = await Promise.all(metrics.map(async ({ id, title, dataset, key, unit, icon }) => {
    const rows = await db.garminRecord.findMany({
      where: { athleteId: access.athleteId, dataset: { in: id === "heart" ? ["health", "heart"] : [dataset] },
        date: { lte: asDate(day) },
        ...(id === "sleep" ? { OR: [{ data: { path: key.split("."), gte: 0 } },
          { data: { path: ["sleepTimeSeconds"], gte: 0 } }] } : { data: { path: key.split("."), gte: 0 } }) },
      select: { date: true, data: true },
      orderBy: [{ date: "desc" }, { dataset: "asc" }, { sourceKey: "asc" }], take: id === "heart" ? 4 : 2,
    });
    const [current] = rows;
    const value = num(at(current?.data, key));
    const sleepSeconds = id === "sleep" ? num(at(current?.data, "sleepTimeSeconds")) : null;
    const date = current?.date && iso(current.date);
    const previous = rows.find(row => row.date && iso(row.date) !== date);
    const before = num(at(previous?.data, key));
    const change = !briefing && !["energy", "movement"].includes(id) && previous?.date &&
      value !== null && before !== null ? <> · تغییر از {pretty(iso(previous.date))} {number(value - before)} <bdi>{unit}</bdi></> : null;
    const note = date ? <>گارمین · {pretty(date)}{diff(day, date) > 1 ? " · قدیمی" : ""}
      {sleepSeconds !== null && value !== null && <> · مدت خواب <bdi>{duration(sleepSeconds)}</bdi></>}{change}</> : undefined;
    return <SummaryCard key={id} title={value === null && sleepSeconds !== null ? "مدت خواب" : title}
      icon={icon} href={"/health/" + id} value={value ?? (sleepSeconds === null ? null : duration(sleepSeconds))}
      unit={value === null ? undefined : unit} note={note}/>;
  }));
  return <div className="v3-metric-grid">{cards}</div>;
}
