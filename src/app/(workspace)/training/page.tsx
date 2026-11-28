import { requireSharedUser } from "../../../lib/session";
import { EmptyState, PageHeading, Panel } from "../../../components/ui";
const days = ["شنبه","یکشنبه","دوشنبه","سه‌شنبه","چهارشنبه","پنجشنبه","جمعه"];
export default async function TrainingPage() { await requireSharedUser();
  return <>
    <PageHeading title="برنامه تمرینی" description="تقویم هفتگی · شنبه تا جمعه"/>
    <Panel title="ساختار برنامه هفته"><p className="muted">این نما فقط قالب تقویم است؛ ثبت و تغییر برنامه در مرحله توسعه ماژول فعال می‌شود.</p>
      <div className="week-grid">{days.map(day => <article key={day} className="week-day"><h3>{day}</h3>{["صبح","عصر"].map(slot => <div key={slot} className="slot"><p className="muted">{slot}</p><span>بدون برنامه</span></div>)}</article>)}</div>
    </Panel>
    <Panel title="جلسات تمرینی"><EmptyState title="جلسه‌ای برای نمایش وجود ندارد" description="ثبت تمرین و جابه‌جایی هفته‌ها در Issueهای ماژول تمرینی پیاده‌سازی می‌شوند."/></Panel>
  </>;
}
