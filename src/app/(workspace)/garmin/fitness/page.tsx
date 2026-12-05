import { LoadingSkeleton } from "../../../../components/ui";
import { Suspense } from "react";
import { requireAnalytics } from "../../../../features/garmin/access";
import { WellnessPage } from "../../../../features/garmin/wellness";
import type { RangeQuery } from "../../../../lib/analytics-range";

export default async function Page({ searchParams }: { searchParams: Promise<RangeQuery> }) {
  const access = await requireAnalytics("activities");
  return <Suspense fallback={<LoadingSkeleton/>}>
    <WellnessPage access={access} section="fitness" query={await searchParams}/>
  </Suspense>;
}
