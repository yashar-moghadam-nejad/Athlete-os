import { requireAnalytics } from "../../../../../features/garmin/access";
import { ActivityDetail } from "../../../../../features/garmin/activities";
import type { Search } from "../../../../../features/garmin/wellness";

export default async function Page({ params, searchParams }: { params: Promise<{id:string}>; searchParams: Promise<Search> }) {
  const access = await requireAnalytics("activities");
  return <ActivityDetail allowRaw={access.owner} athleteId={access.athleteId} id={(await params).id} query={await searchParams}/>;
}
