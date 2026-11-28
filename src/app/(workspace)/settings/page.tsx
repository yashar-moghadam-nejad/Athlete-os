import { ActionLink, PageHeading, Panel } from "../../../components/ui";
import { requireActiveUser } from "../../../lib/session";
import { logout } from "../../logout/actions";
export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ access?: string }> }) {
  const user = await requireActiveUser();
  const { access } = await searchParams;
  return <><PageHeading title="تنظیمات" description="مدیریت حساب و دسترسی‌ها"/>
    {access === "denied" && <Panel><p role="alert" className="field-error">دسترسی به فضای مشترک فعال نیست.</p></Panel>}
    <Panel title="حساب کاربری"><div className="setting-row"><div><h3>{user.displayName}</h3><p dir="ltr" className="muted">{user.email}</p></div><span>{user.role === "ATHLETE" ? "ورزشکار" : "مربی"}</span></div>
      <div className="setting-row"><span>رمز عبور</span><ActionLink href="/change-password">تغییر رمز</ActionLink></div>
      {user.role === "ATHLETE" && <div className="setting-row"><div><h3>مدیریت دسترسی مربی</h3><p className="muted">تنظیم دسترسی مربی در Issue مربوط فعال می‌شود.</p></div></div>}
    </Panel>
    <Panel title="تنظیمات نمایش"><div className="setting-row"><span>زبان</span><span>فارسی</span></div><div className="setting-row"><span>تقویم</span><span>شمسی</span></div><div className="setting-row"><span>منطقه زمانی</span><span>تهران</span></div></Panel>
    <form action={logout}><button type="submit" className="button">خروج از حساب</button></form>
  </>;
}
