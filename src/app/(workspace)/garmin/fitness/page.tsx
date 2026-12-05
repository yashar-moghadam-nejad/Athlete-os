import { LoadingSkeleton } from "../../../../components/ui";
import { Suspense } from "react";
import { requireAnalytics } from "../../../../features/garmin/access";
import { WellnessPage, type Search } from "../../../../features/garmin/wellness";

export default async function Page({ searchParams }: { searchParams: Promise<Search> }) {
  const access = await requireAnalytics("activities");
  const athleteId = access.athleteId;
  return <Suspense fallback={<LoadingSkeleton/>}>
    <WellnessPage athleteId={athleteId} section="fitness" query={await searchParams} allowRaw={access.owner}/>
  </Suspense>;
}
