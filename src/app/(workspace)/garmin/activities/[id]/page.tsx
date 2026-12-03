import { requireGarminAthlete } from "../../../../../features/garmin/access";
import { ActivityDetail } from "../../../../../features/garmin/activities";
import type { Search } from "../../../../../features/garmin/wellness";

export default async function Page({ params, searchParams }: { params: Promise<{id:string}>; searchParams: Promise<Search> }) {
  return <ActivityDetail athleteId={await requireGarminAthlete()} id={(await params).id} query={await searchParams}/>;
}
