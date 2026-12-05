import { LoadingSkeleton } from "../../../../components/ui";
import { Suspense } from "react";
import { requireAnalytics } from "../../../../features/garmin/access";
import { ActivitiesPage } from "../../../../features/garmin/activities";
import type { Search } from "../../../../features/garmin/wellness";

export default async function Page({ searchParams }: { searchParams: Promise<Search> }) {
  const access = await requireAnalytics("activities");
  const athleteId = access.athleteId;
  return <Suspense fallback={<LoadingSkeleton/>}>
    <ActivitiesPage athleteId={athleteId} query={await searchParams} allowRaw={access.owner}/>
  </Suspense>;
}
