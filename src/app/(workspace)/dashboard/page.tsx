import { redirect } from "next/navigation";
import Link from "next/link";
import { Icon } from "../../../components/icon";
import { PageHeading } from "../../../components/ui";
import { analyticsAccess } from "../../../features/garmin/access";
import { GarminDashboard } from "../../../features/garmin/dashboard";
import { SyncStatus } from "../../../features/garmin/sync-status";
import { splitRaces } from "../../../features/races/service";
import { BodySummary } from "../../../features/workspace/body";
import { SectionHeading } from "../../../features/workspace/cards";
import type { Values } from "../../../features/body/fields";
import { today, iso, pretty, countdown } from "../../../lib/dates";
import { withScope } from "../../../lib/domain";

import { requireActiveUser } from "../../../lib/session";

export default async function DashboardPage() {
  const now = today(), actor = await requireActiveUser(), access = await analyticsAccess();
  if (actor.role === "COACH" && !access) redirect("/settings?access=denied");
  const data = access && (access.races || access.body) ? await withScope(actor, async (tx, scope) => {
    const where = { athleteId: scope.athleteId };
    const [races, body] = await Promise.all([
      !scope.viewer || scope.viewer.shareRaces ? tx.race.findMany({ where,
        orderBy: [{ raceDate: "asc" }, { createdAt: "asc" }, { id: "asc" }] }) : null,
      !scope.viewer || scope.viewer.shareBody ? tx.bodyAnalysis.findMany({ where,
        orderBy: [{ testDate: "desc" }, { testTime: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }, { id: "desc" }], take: 2 }) : null,
    ]);
    return { goal: races && splitRaces(races, now), body: body?.map(row => ({ ...row, testDate: iso(row.testDate), values: row.values as Values })) };
  }, false, "dashboard") : null;
  const featured = data?.goal?.featured;
  return <>
    {actor.role === "VIEWER" && <p className="v3-viewer-notice">دسترسی فقط خواندنی · اطلاعاتی که ورزشکار با شما به اشتراک گذاشته است</p>}
    <PageHeading title="وضعیت امروز" description={pretty(now)} action={access?.owner && <SyncStatus athleteId={access.athleteId}/>}/>
    {access && <GarminDashboard access={access} today={now}/>}
    {data?.body && <section><SectionHeading title="آخرین آنالیز بدنی" href="/body"/><BodySummary rows={data.body}/></section>}
    {data?.goal && <section><SectionHeading title={data.goal.primary ? "هدف اصلی" : "نزدیک‌ترین مسابقه"} href="/races" label="مسابقات"/>
      <Link href="/races" className="panel v3-link-card v3-goal" prefetch={false}>
        <span className="garmin-sport"><Icon name="races"/></span>
        <span className="v3-grow"><strong dir="auto">{featured?.name ?? "مسابقه‌ای در پیش نیست"}</strong>
          {featured && <><br/><small>{pretty(iso(featured.raceDate))}</small></>}
        </span>
        {featured && <strong className="accent">{countdown(iso(featured.raceDate), now)}</strong>}
      </Link>
    </section>}
    {(!access || !Object.values({ activities: access.activities, health: access.health, recovery: access.recovery, races: access.races, body: access.body }).some(Boolean)) &&
      <p className="panel">اطلاعاتی برای نمایش در فضای مشترک در دسترس نیست.</p>}
  </>;
}
