import { pretty } from "../../lib/dates";
import type { AnalyticsAccess } from "../garmin/access";
import { readSportFitness } from "../garmin/wellness-read";
import { fitness } from "../garmin/metrics";
import { SummaryCard } from "./cards";

export async function SportCards({ access, briefing = false }: { access: AnalyticsAccess; briefing?: boolean }) {
  const cards = await Promise.all((briefing ? ["generic", "cycling"] as const : ["generic", "cycling", "threshold"] as const).map(async kind => {
    const { date, value } = await readSportFitness(access, kind);
    const title = kind === "generic" ? "VO₂ Max دویدن" : kind === "cycling" ? "VO₂ Max دوچرخه‌سواری" : fitness[kind][0];
    return <SummaryCard key={kind} href={"/performance/" + kind} title={title} icon="performance" value={value}
      unit={fitness[kind][3]} note={date ? "گارمین · " + pretty(date) : undefined}/>;
  }));
  return <div className="v3-metric-grid">{cards}</div>;
}
