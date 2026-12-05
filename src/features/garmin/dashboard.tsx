import Link from "next/link";
import { Icon } from "../../components/icon";
import { asDate, number, weekStart } from "../../lib/dates";
import { db } from "../../lib/db";
import { SectionHeading } from "../workspace/cards";
import { ConditionCards } from "../workspace/health";
import { SportCards } from "../workspace/progress";
import { ActivityLink } from "./activities";
import type { analyticsAccess } from "./access";
import { duration, sportName } from "./format";
import { trainingSummary } from "./training-summary";

export async function GarminDashboard({ access, today }: {
  access: NonNullable<Awaited<ReturnType<typeof analyticsAccess>>>; today: string;
}) {
  const { athleteId } = access;
  const [week, latest] = access.activities ? await Promise.all([
    db.garminRecord.findMany({ where: { athleteId, dataset: "activity", parentId: null,
      date: { gte: asDate(weekStart(today)), lte: asDate(today) } },
      select: { parentId: true, duration: true, distance: true, groupKey: true } }),
    db.garminRecord.findFirst({ where: { athleteId, dataset: "activity", parentId: null },
      orderBy: [{ occurredAt: { sort: "desc", nulls: "last" } }, { date: { sort: "desc", nulls: "last" } }, { sourceKey: "desc" }] }),
  ]) : [[], null];
  const summary = trainingSummary(week);
  return <>
    {(access.health || access.recovery) && <section><SectionHeading title="سلامت و ریکاوری" href="/health"/>
      <ConditionCards access={access} briefing/>
    </section>}
    {access.activities && <>
      <div className="v3-today-columns">
        <section><SectionHeading title="تمرینات این هفته" href={"/activities?range=week"} label="همه تمرینات"/>
          <div className="panel v3-today-total">
            <strong><bdi>{duration(summary.duration)}</bdi></strong>
            <p className="muted">{summary.count ? number(summary.count) + " جلسه مستقل ثبت‌شده · گارمین" : "جلسه‌ای در این هفته ثبت نشده است."}</p>
            {summary.sports.map(s => <div key={s.group} className="v3-sport-row">
              <Icon name={s.group}/><span className="v3-grow">{sportName(s.group)}</span><bdi>{duration(s.duration)}</bdi>
            </div>)}
          </div>
        </section>
        <section><SectionHeading title="آخرین فعالیت" href="/activities" label="همه فعالیت‌ها"/>
          {latest ? <ActivityLink row={latest}/> : <Link className="panel v3-link-card" href="/activities">هنوز فعالیتی ثبت نشده است.</Link>}
        </section>
      </div>
      <section><SectionHeading title="پیشرفت ورزشی" href="/performance"/><SportCards athleteId={athleteId} briefing/></section>
    </>}
  </>;
}
