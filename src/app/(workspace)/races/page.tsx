import { requireSharedUser } from "../../../lib/session";
import { EmptyState, PageHeading, Panel } from "../../../components/ui";
export default async function RacesPage() { await requireSharedUser();
  return <><PageHeading title="مسابقات" description="اهداف ورزشی، مسابقات پیش رو و سوابق"/>
    <Panel title="هدف اصلی"><EmptyState title="هدف اصلی تعیین نشده" description="پس از فعال شدن ثبت مسابقه، یک مسابقه فعال را می‌توان به‌عنوان هدف اصلی انتخاب کرد."/></Panel>
    <Panel title="مسابقات پیش رو"><EmptyState title="مسابقه‌ای برای نمایش نیست" description="روزشمار بر مبنای تاریخ تهران در مرحله توسعه ماژول مسابقات فعال می‌شود."/></Panel>
    <Panel title="سوابق مسابقات"><EmptyState title="سابقه‌ای ثبت نشده" description="نتایج و مسابقات گذشته در این بخش نمایش داده می‌شوند."/></Panel></>;
}
