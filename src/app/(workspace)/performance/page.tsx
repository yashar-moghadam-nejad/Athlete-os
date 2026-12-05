import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeading, ActionLink } from "../../../components/ui";
import { analyticsAccess } from "../../../features/garmin/access";
import { WellnessPage } from "../../../features/garmin/wellness";
import type { RangeQuery } from "../../../lib/analytics-range";
import { SportCards } from "../../../features/workspace/progress";
import { BodySummary } from "../../../features/workspace/body";
import { SectionHeading } from "../../../features/workspace/cards";
import { readBodyPreview } from "../../../features/body/service";
import { sharedPage } from "../../../lib/read-shared";

export default async function ProgressPage({ searchParams }: { searchParams: Promise<RangeQuery> }) {
  const access = await analyticsAccess();
  if (!access || (!access.activities && !access.body)) notFound();
  const query = await searchParams;
  if (query.range || query.from || query.to) {
    if (!access.activities) notFound();
    return <WellnessPage access={access} section="fitness" query={query}/>;
  }
  const body = access.body ? await sharedPage(readBodyPreview) : null;
  return <><PageHeading title="پیشرفت" description="عملکرد ورزشی و ترکیب بدن"/>
    <nav className="garmin-tabs v3-chips" aria-label="بخش‌های پیشرفت">
      {access.activities && <Link className="button" href="#sports-progress">عملکرد ورزشی</Link>}
      {access.body && <Link className="button" href="/body" prefetch={false}>آنالیز بدنی</Link>}
    </nav>
    {access.activities && <section id="sports-progress">
      <SectionHeading title="عملکرد ورزشی" href="/performance/load" label="حجم و بار تمرین"/>
      <SportCards access={access}/>
    </section>}
    {body && <section><SectionHeading title="آنالیز بدنی" href="/body"/>
      <BodySummary rows={body.rows}/>
      {body.canEdit && <ActionLink href="/body?tab=new">ثبت تست</ActionLink>}
    </section>}
  </>;
}
