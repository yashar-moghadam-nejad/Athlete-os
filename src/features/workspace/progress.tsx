import { asDate, iso, pretty, today } from "../../lib/dates";
import { db } from "../../lib/db";
import { at, fitness, num } from "../garmin/metrics";
import { SummaryCard } from "./cards";

export async function SportCards({ athleteId, briefing = false }: { athleteId: string; briefing?: boolean }) {
  const cards = await Promise.all((briefing ? ["generic", "cycling"] as const : ["generic", "cycling", "threshold"] as const).map(async kind => {
    const row = await db.garminRecord.findFirst({
      where: { athleteId, date: { lte: asDate(today()) },
        ...(kind === "threshold" ? { dataset: "detail", data: { path: ["summaryDTO", "lactateThresholdHeartRate"], gt: 0 } }
          : { dataset: "fitness", sourceKey: { startsWith: kind + ":" }, OR: [
            { data: { path: ["vo2MaxPreciseValue"], gt: 0 } }, { data: { path: ["vo2MaxValue"], gt: 0 } },
          ] }) },
      orderBy: [{ date: "desc" }, { sourceKey: "desc" }], select: { date: true, data: true },
    });
    const value = kind === "threshold" ? num(at(row?.data, "summaryDTO.lactateThresholdHeartRate"))
      : [num(at(row?.data, "vo2MaxPreciseValue")), num(at(row?.data, "vo2MaxValue"))].find(n => n !== null && n > 0) ?? null;
    const title = kind === "generic" ? "VO₂ Max دویدن" : kind === "cycling" ? "VO₂ Max دوچرخه‌سواری" : fitness[kind][0];
    return <SummaryCard key={kind} href={"/performance/" + kind} title={title} icon="performance" value={value}
      unit={fitness[kind][3]} note={row?.date ? "گارمین · " + pretty(iso(row.date)) : undefined}/>;
  }));
  return <div className="v3-metric-grid">{cards}</div>;
}
