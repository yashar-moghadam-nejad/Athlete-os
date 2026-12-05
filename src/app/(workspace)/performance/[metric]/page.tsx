import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAnalytics } from "../../../../features/garmin/access";
import { WellnessPage, type Search } from "../../../../features/garmin/wellness";

export default async function PerformanceDetail({ params, searchParams }: { params: Promise<{ metric: string }>; searchParams: Promise<Search> }) {
  const { metric } = await params;
  if (!["generic", "cycling", "threshold", "load"].includes(metric)) notFound();
  const access = await requireAnalytics("activities");
  return <WellnessPage athleteId={access.athleteId} section="fitness" query={await searchParams} allowRaw={access.owner}
    selected={metric} navigation={<Link className="v3-back" href="/performance" prefetch={false}>بازگشت به پیشرفت</Link>}/>;
}
