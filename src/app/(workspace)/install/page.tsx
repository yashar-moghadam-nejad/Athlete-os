import Link from "next/link";
import { InstallButton } from "../../../components/pwa";
import { PageHeading, Panel } from "../../../components/ui";

export default function InstallPage() {
  return <><Link className="v3-back" href="/more">بازگشت به بیشتر</Link>
    <PageHeading title="نصب برنامه" description="Athlete OS را به صفحهٔ اصلی دستگاه اضافه کنید."/>
    <Panel title="آیفون و آیپد"><p>در Safari دکمهٔ اشتراک‌گذاری را بزنید و گزینهٔ «Add to Home Screen» را انتخاب کنید. سپس افزودن را تأیید کنید.</p></Panel>
    <Panel title="اندروید و رایانه"><p>از دکمهٔ نصب در این صفحه یا گزینهٔ «Install app» در منوی مرورگر سازگار مانند Chrome استفاده کنید.</p><InstallButton/></Panel>
    <p className="muted">برای مشاهدهٔ اطلاعات ورزشی به اینترنت نیاز دارید.</p>
  </>;
}
