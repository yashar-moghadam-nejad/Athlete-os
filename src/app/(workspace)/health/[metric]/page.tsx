import Link from "next/link";
import { notFound } from "next/navigation";
import { analyticsAccess } from "../../../../features/garmin/access";
import { WellnessPage } from "../../../../features/garmin/wellness";
import type { RangeQuery } from "../../../../lib/analytics-range";
import { healthMetrics, HealthTabs, metricArea } from "../../../../features/workspace/health";

export default async function HealthDetail({ params, searchParams }: { params: Promise<{ metric: string }>; searchParams: Promise<RangeQuery> }) {
  const { metric: metricId } = await params;
  const selected = healthMetrics.find(m => m.id === metricId);
  const access = await analyticsAccess();
  if (!selected || !access || !access[metricArea(selected.dataset)]) notFound();
  const query = await searchParams;
  const range = new URLSearchParams(Object.entries(query).filter((entry): entry is [string, string] =>
    typeof entry[1] === "string" && ["range", "from", "to", "calendar"].includes(entry[0])));
  return <WellnessPage access={access} section={metricArea(selected.dataset)}
    query={selected.id === "hrv" ? { ...query, tab: "hrv" } : { ...query, tab: undefined }} selected={selected.id}
    navigation={<><Link className="v3-back" href="/health">بازگشت به سلامت و ریکاوری</Link>
      <HealthTabs access={access} selected={selected.id} range={range.toString()}/>
    </>}/>;
}
