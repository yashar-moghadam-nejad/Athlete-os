import Link from "next/link";
import { Icon } from "../../components/icon";
import { number } from "../../lib/dates";
import { SectionHeading } from "../workspace/cards";
import { ConditionCards } from "../workspace/health";
import { SportCards } from "../workspace/progress";
import { ActivityLink } from "./activities";
import type { AnalyticsAccess } from "./access";
import { duration, sportName } from "./format";
import { readActivityBriefing } from "./activity-read";

export async function GarminDashboard({ access, today }: {
  access: AnalyticsAccess; today: string;
}) {
  const briefing = access.activities ? await readActivityBriefing(access, today) : null;
  return <>
    {(access.health || access.recovery) && <section><SectionHeading title="سلامت و ریکاوری" href="/health"/>
      <ConditionCards access={access} briefing/>
    </section>}
    {briefing && <>
      <div className="v3-today-columns">
        <section><SectionHeading title="تمرینات این هفته" href={"/activities?range=week"} label="همه تمرینات"/>
          <div className="panel v3-today-total">
            <strong><bdi>{duration(briefing.summary.duration)}</bdi></strong>
            <p className="muted">{briefing.summary.count ? number(briefing.summary.count) + " جلسه مستقل ثبت‌شده · گارمین" : "جلسه‌ای در این هفته ثبت نشده است."}</p>
            {briefing.summary.sports.map(s => <div key={s.group} className="v3-sport-row">
              <Icon name={s.group}/><span className="v3-grow">{sportName(s.group)}</span><bdi>{duration(s.duration)}</bdi>
            </div>)}
          </div>
        </section>
        <section><SectionHeading title="آخرین فعالیت" href="/activities" label="همه فعالیت‌ها"/>
          {briefing.latest ? <ActivityLink row={briefing.latest}/> : <Link className="panel v3-link-card" href="/activities">هنوز فعالیتی ثبت نشده است.</Link>}
        </section>
      </div>
      <section><SectionHeading title="پیشرفت ورزشی" href="/performance"/><SportCards access={access} briefing/></section>
    </>}
  </>;
}
