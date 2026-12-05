import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAnalytics } from "../../../../features/garmin/access";
import { WellnessPage } from "../../../../features/garmin/wellness";
import type { RangeQuery } from "../../../../lib/analytics-range";

export default async function PerformanceDetail({ params, searchParams }: { params: Promise<{ metric: string }>; searchParams: Promise<RangeQuery> }) {
  const { metric } = await params;
  if (!["generic", "cycling", "threshold", "load"].includes(metric)) notFound();
  const access = await requireAnalytics("activities");
  return <WellnessPage access={access} section="fitness" query={await searchParams}
    selected={metric} navigation={<Link className="v3-back" href="/performance" prefetch={false}>بازگشت به پیشرفت</Link>}/>;
}
