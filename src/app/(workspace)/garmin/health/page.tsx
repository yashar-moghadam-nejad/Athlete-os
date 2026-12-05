import { LoadingSkeleton } from "../../../../components/ui";
import { Suspense } from "react";
import { requireAnalytics } from "../../../../features/garmin/access";
import { WellnessPage } from "../../../../features/garmin/wellness";
import type { RangeQuery } from "../../../../lib/analytics-range";

export default async function Page({ searchParams }: { searchParams: Promise<RangeQuery> }) {
  const access = await requireAnalytics("health");
  return <Suspense fallback={<LoadingSkeleton/>}>
    <WellnessPage access={access} section="health" query={await searchParams}/>
  </Suspense>;
}
