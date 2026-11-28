import { ActionLink, EmptyState, PageHeading, Panel } from "../../components/ui";

export function DashboardContent() {
  return <>
    <PageHeading title="داشبورد" description="برنامه تمرینی و اهداف مسابقه‌ای در یک نگاه"/>
    <section className="panel hero"><div><p className="eyebrow">هدف اصلی</p><h2>مسیر رسیدن به هدف</h2><p className="muted">پس از تعریف مسابقه، روزشمار اینجا نمایش داده می‌شود.</p><div className="hero-action"><ActionLink href="/races">مشاهده مسابقات</ActionLink></div></div><div className="hero-count"><span aria-hidden="true">—</span><p className="muted">روز تا مسابقه</p></div></section>
    <div className="two-columns">
      <Panel title="تمرینات امروز"><EmptyState title="هنوز برنامه‌ای ثبت نشده" description="جلسات صبح و عصر بعد از اتصال ماژول برنامه تمرینی نمایش داده می‌شوند." action={<ActionLink href="/training">برنامه تمرینی</ActionLink>}/></Panel>
      <Panel title="مسابقات پیش رو"><EmptyState title="هنوز مسابقه‌ای ثبت نشده" description="مسابقات فعال و روزشمار آن‌ها در این بخش قرار می‌گیرند." action={<ActionLink href="/races">مسابقات</ActionLink>}/></Panel>
    </div>
    <Panel title="برنامه هفته جاری"><EmptyState title="تقویم تمرینی" description="نمای خلاصه هفته پس از پیاده‌سازی ماژول تقویم فعال می‌شود." action={<ActionLink href="/training">مشاهده تقویم</ActionLink>}/></Panel>
  </>;
}
