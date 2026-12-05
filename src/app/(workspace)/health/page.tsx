import { notFound } from "next/navigation";
import { PageHeading } from "../../../components/ui";
import { analyticsAccess } from "../../../features/garmin/access";
import { WellnessPage, type Search } from "../../../features/garmin/wellness";
import { ConditionCards, HealthTabs } from "../../../features/workspace/health";

export default async function HealthPage({ searchParams }: { searchParams: Promise<Search> }) {
  const access = await analyticsAccess();
  if (!access || (!access.health && !access.recovery)) notFound();
  const query = await searchParams;
  if (query.range || query.from || query.to) {
    if (!access.health) notFound();
    return <WellnessPage athleteId={access.athleteId} section="health" query={query} allowRaw={access.owner}/>;
  }
  return <><PageHeading title="سلامت و ریکاوری" description="آخرین اندازه‌گیری‌های ثبت‌شده"/>
    <HealthTabs access={access}/><ConditionCards access={access}/>
  </>;
}
