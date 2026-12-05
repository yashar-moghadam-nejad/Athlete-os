import Link from "next/link";
import { number, pretty, today } from "../../lib/dates";
import type { AnalyticsAccess } from "../garmin/access";
import { healthMetrics, metricArea, readCondition } from "../garmin/wellness-read";
import { duration } from "../garmin/format";
import { SummaryCard } from "./cards";

export { healthMetrics, metricArea };

const metricTabs = { sleep: "خواب", hrv: "HRV", heart: "ضربان", energy: "انرژی", stress: "استرس", respiration: "تنفس", movement: "تحرک" };

export function HealthTabs({ access, selected, range }: { access: AnalyticsAccess; selected?: string; range?: string }) {
  return <nav className="garmin-tabs v3-chips" aria-label="شاخص‌های سلامت و ریکاوری">
    <Link className="button" href="/health" prefetch={false} aria-current={selected ? undefined : "page"}>خلاصه</Link>
    {healthMetrics.filter(m => access[metricArea(m.dataset)]).map(m => <Link className="button" key={m.id}
      href={"/health/" + m.id + (range ? "?" + range : "")} prefetch={false}
      aria-current={m.id === selected ? "page" : undefined}>{metricTabs[m.id]}</Link>)}
  </nav>;
}

export async function ConditionCards({ access, briefing = false }: {
  access: AnalyticsAccess; briefing?: boolean;
}) {
  const day = today();
  const metrics = healthMetrics.filter(m => access[metricArea(m.dataset)] &&
    (!briefing || ["sleep", "hrv", "heart", "stress"].includes(m.id)));
  const cards = await Promise.all(metrics.map(async metric => {
    const { id, title, unit, icon } = metric;
    const { value, date, sleepSeconds, stale, previousDate, previousValue } = await readCondition(access, metric.id, day);
    const change = !briefing && !["energy", "movement"].includes(id) && previousDate &&
      value !== null && previousValue !== null ? <> · تغییر از {pretty(previousDate)} {number(value - previousValue)} <bdi>{unit}</bdi></> : null;
    const note = date ? <>گارمین · {pretty(date)}{stale ? " · قدیمی" : ""}
      {sleepSeconds !== null && value !== null && <> · مدت خواب <bdi>{duration(sleepSeconds)}</bdi></>}{change}</> : undefined;
    return <SummaryCard key={id} title={value === null && sleepSeconds !== null ? "مدت خواب" : title}
      icon={icon} href={"/health/" + id} value={value ?? (sleepSeconds === null ? null : duration(sleepSeconds))}
      unit={value === null ? undefined : unit} note={note}/>;
  }));
  return <div className="v3-metric-grid">{cards}</div>;
}
