import Link from "next/link";
import { Panel } from "../../components/ui";
import { asDate, iso, plus } from "../../lib/dates";
import { db } from "../../lib/db";
import { ActivityLink } from "./activities";
import { DayLabel, MetricCard, timeLabel } from "./display";
import { at, health, hrv, sleep, type Metric, type Value } from "./metrics";

export async function GarminDashboard({ athleteId, today }: { athleteId: string; today: string }) {
  const [rows, latest, connection] = await Promise.all([
    db.garminRecord.findMany({ where: { athleteId, dataset: { in: ["health", "sleep", "hrv"] },
      date: { gte: asDate(plus(today, -1)), lte: asDate(today) } },
      orderBy: [{ date: "desc" }, { occurredAt: "desc" }, { sourceKey: "asc" }] }),
    db.garminRecord.findFirst({ where: { athleteId, dataset: "activity", parentId: null },
      orderBy: { occurredAt: { sort: "desc", nulls: "last" } } }),
    db.garminConnection.findUnique({ where: { athleteId } }),
  ]);
  const daily = rows.find(row => row.dataset === "health" && row.date && iso(row.date) === today);
  const overnight = (name: string) => rows.find(row => row.dataset === name && row.date && iso(row.date) === today);
  const lastSleep = overnight("sleep"), lastHrv = overnight("hrv");
  const cards: [Metric, Value, string][] = [
    [sleep["sleepScores.overall.value"], at(lastSleep?.data, "sleepScores.overall.value"), "recovery?tab=sleep"],
    [hrv["hrvSummary.lastNightAvg"], at(lastHrv?.data, "hrvSummary.lastNightAvg"), "recovery?tab=hrv"],
    ...(["restingHeartRate", "averageStressLevel", "totalKilocalories", "totalSteps"] as const)
      .map((key): [Metric, Value, string] => [health[key], at(daily?.data, key), "health"]),
  ];
  return <Panel title="نمای کلی گارمین">
    <p className="muted"><DayLabel value={today}/> · {!connection?.enabled ? "همگام‌سازی غیرفعال است." :
      connection.validatedAt ? "آخرین اعتبارسنجی " + timeLabel(connection.validatedAt) : "اتصال هنوز اعتبارسنجی نشده است."}</p>
    <div className="garmin-grid">{cards.map(([metric, value, route]) =>
      <Link key={metric[1]} href={"/garmin/" + route}><MetricCard metric={metric} value={value}
        note={route === "health" ? "روز جاری · پوشش ممکن است ناقص باشد" : "شب منتهی به تاریخ امروز"}/></Link>)}</div>
    <h3 className="hero-action">آخرین فعالیت ورزشی</h3>
    {latest ? <ActivityLink row={latest}/> : <p className="muted">فعالیتی ثبت نشده است.</p>}
  </Panel>;
}
