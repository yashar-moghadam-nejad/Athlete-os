import { requireAnalytics } from "../../../../../features/garmin/access";
import { ActivityDetail } from "../../../../../features/garmin/activities";
import type { RangeQuery } from "../../../../../lib/analytics-range";

export default async function Page({ params, searchParams }: { params: Promise<{id:string}>; searchParams: Promise<RangeQuery> }) {
  const access = await requireAnalytics("activities");
  return <ActivityDetail access={access} id={(await params).id} query={await searchParams}/>;
}
