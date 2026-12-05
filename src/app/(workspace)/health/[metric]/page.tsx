import Link from "next/link";
import { notFound } from "next/navigation";
import { analyticsAccess } from "../../../../features/garmin/access";
import { WellnessPage, type Search } from "../../../../features/garmin/wellness";
import { healthMetrics, metricArea } from "../../../../features/workspace/health";

export default async function HealthDetail({ params, searchParams }: { params: Promise<{ metric: string }>; searchParams: Promise<Search> }) {
  const { metric: metricId } = await params;
  const selected = healthMetrics.find(m => m.id === metricId);
  const access = await analyticsAccess();
  if (!selected || !access || !access[metricArea(selected.dataset)]) notFound();
  const query = await searchParams;
  const tabs = healthMetrics.filter(m => access[metricArea(m.dataset)]);
  const range = new URLSearchParams(Object.entries(query).filter((entry): entry is [string, string] =>
    typeof entry[1] === "string" && ["range", "from", "to", "calendar"].includes(entry[0])));
  return <WellnessPage athleteId={access.athleteId} section={metricArea(selected.dataset)}
    query={selected.id === "hrv" ? { ...query, tab: "hrv" } : { ...query, tab: undefined }} allowRaw={access.owner} selected={selected.id}
    navigation={<><Link className="v3-back" href="/health">بازگشت به سلامت و ریکاوری</Link>
      <nav className="garmin-tabs v3-chips" aria-label="شاخص‌های سلامت و ریکاوری">
        {tabs.map(m => <Link className="button" key={m.id} href={"/health/" + m.id + (range.size ? "?" + range : "")}
          prefetch={false} aria-current={m.id === selected.id ? "page" : undefined}>{m.title}</Link>)}
      </nav>
    </>}/>;
}
