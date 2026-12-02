import { Suspense } from "react";
import { requireGarminAthlete } from "../../../../features/garmin/access";
import { WellnessPage, type Search } from "../../../../features/garmin/wellness";

export default async function Page({ searchParams }: { searchParams: Promise<Search> }) {
  const athleteId = await requireGarminAthlete();
  return <Suspense fallback={<p className="panel" role="status">در حال بارگیری داده‌های گارمین…</p>}>
    <WellnessPage athleteId={athleteId} section="recovery" query={await searchParams}/>
  </Suspense>;
}
