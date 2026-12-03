import { Suspense } from "react";
import { requireGarminAthlete } from "../../../../features/garmin/access";
import { ActivitiesPage } from "../../../../features/garmin/activities";
import type { Search } from "../../../../features/garmin/wellness";

export default async function Page({ searchParams }: { searchParams: Promise<Search> }) {
  const athleteId = await requireGarminAthlete();
  return <Suspense fallback={<p className="panel" role="status">در حال بارگیری داده‌های گارمین…</p>}>
    <ActivitiesPage athleteId={athleteId} query={await searchParams}/>
  </Suspense>;
}
