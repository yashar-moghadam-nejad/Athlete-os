import { LoadingSkeleton } from "../../../../components/ui";
import { Suspense } from "react";
import { requireAnalytics } from "../../../../features/garmin/access";
import { ActivitiesPage } from "../../../../features/garmin/activities";
import type { RangeQuery } from "../../../../lib/analytics-range";

export default async function Page({ searchParams }: { searchParams: Promise<RangeQuery> }) {
  const access = await requireAnalytics("activities");
  return <Suspense fallback={<LoadingSkeleton/>}>
    <ActivitiesPage access={access} query={await searchParams}/>
  </Suspense>;
}
