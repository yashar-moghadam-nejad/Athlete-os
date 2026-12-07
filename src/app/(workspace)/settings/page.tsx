import Link from "next/link";
import { ViewerSettings } from "./viewer-settings";
import { IntegrationSettings } from "../../../features/integration/settings";
import { athleteProfile } from "../../../features/garmin/access";
import { GarminSettings } from "../../../features/garmin/settings";
import { ActionLink, PageHeading, Panel } from "../../../components/ui";
import { Feedback } from "../../../components/mvp-display";
import { ConfirmForm, Submit } from "../../../components/mvp-forms";
import { requireActiveUser } from "../../../lib/session";
import { listCoaches } from "../../../features/settings/service";
import { logout } from "../../logout/actions";
import { profileAction, coachAction, sharingAction } from "./actions";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ access?: string; result?: string; garmin?: string }> }) {
  const user = await requireActiveUser();
  const { access, result, garmin } = await searchParams;
  const [athlete, membership] = await Promise.all([athleteProfile(user), user.role === "ATHLETE" ? listCoaches(user) : null]);
  const role = user.role === "ATHLETE" ? "ورزشکار" : user.role === "COACH" ? "مربی" : "مشاهده‌گر";

  return <><Link className="v3-back" href="/more">بازگشت به بیشتر</Link>
    <PageHeading title="تنظیمات" description="مدیریت حساب و دسترسی‌ها"/><Feedback result={result}/>
    {access === "denied" && <p role="alert" className="feedback warning">دسترسی به فضای مشترک فعال نیست. حساب شخصی شما همچنان در دسترس است.</p>}
    <Panel title="حساب کاربری"><div className="v3-account">
      <div><h3>{user.displayName}</h3>
        <p className="muted"><bdi>{user.email}</bdi> · {role}</p>
        <p className="muted">نام کاربری <bdi>{user.username}</bdi></p>
      </div>
      <ActionLink href="/change-password">تغییر رمز</ActionLink>
    </div>
      {user.role !== "VIEWER" && <details><summary>ویرایش نام نمایشی</summary>
        <form action={profileAction}><input type="hidden" name="previousName" value={user.displayName}/>
          <label className="field">نام نمایشی<input name="displayName" defaultValue={user.displayName} required maxLength={100}/></label>
          <Submit>ذخیره نام</Submit>
        </form></details>}
    </Panel>
    {membership && <CoachSettings membership={membership}/>}
    {athlete && <ViewerSettings actor={user}/>}
    <Panel title="نصب برنامه"><ActionLink href="/install">راهنمای نصب</ActionLink></Panel>
    {athlete && <GarminSettings athleteId={athlete.id} result={garmin}/>}
    {athlete && <IntegrationSettings/>}
    {user.role !== "VIEWER" && <details className="panel v3-detail-disclosure"><summary>تنظیمات نمایش</summary>
      <div className="setting-row"><span>زبان</span><span>فارسی</span></div>
      <div className="setting-row"><span>تقویم</span><span>شمسی</span></div>
      <div className="setting-row"><span>منطقه زمانی</span><span>تهران</span></div>
    </details>}
    <form action={logout}><Submit className="button">خروج از حساب</Submit></form>
  </>;
}

function CoachSettings({ membership }: { membership: Awaited<ReturnType<typeof listCoaches>> }) {
  const { active, coaches, sharing } = membership;
  return <details className="panel v3-detail-disclosure"><summary>مدیریت دسترسی مربی</summary>
    <p className="muted">{active ? "دسترسی مربی فعال است." : "در حال حاضر دسترسی فعالی وجود ندارد."}</p>
    {!coaches.length && <p className="muted">حساب مربی توسط مدیر ایجاد نشده است.</p>}
    {coaches.map(coach => <div key={coach.id} className="setting-row">
      <div><h3>{coach.displayName}</h3><p className="muted"><bdi>{coach.email}</bdi></p>
        <p>{active === coach.id ? "دسترسی فعال" : "بدون دسترسی"}{!coach.isActive ? " · حساب غیرفعال" : ""}</p>
      </div>
      {active === coach.id ? <ConfirmForm label="لغو دسترسی" question="دسترسی مربی به مسابقات و آنالیز بدنی قطع شود؟" action={coachAction}>
        <input type="hidden" name="operation" value="revoke"/><input type="hidden" name="coachId" value={coach.id}/>
        <input type="hidden" name="previousCoach" value={active}/>
      </ConfirmForm> : coach.isActive && <ConfirmForm label="اعطای دسترسی" question="دسترسی مربی به مسابقات و آنالیز بدنی فعال شود؟" action={coachAction}>
        <input type="hidden" name="operation" value="grant"/><input type="hidden" name="coachId" value={coach.id}/>
        <input type="hidden" name="previousCoach" value={active ?? ""}/>
      </ConfirmForm>}
    </div>)}
    {sharing && <section className="v3-setting-group">
      <h2>اشتراک‌گذاری تحلیل‌ها</h2>
      <p className="muted">مربی می‌تواند بخش‌های انتخاب‌شده را مشاهده کند. FIT، مسیر GPS و مدیریت همگام‌سازی در دسترس ورزشکار است.</p>
      <form action={sharingAction}>
        <input type="hidden" name="assignmentId" value={sharing.id}/><input type="hidden" name="version" value={sharing.sharingVersion}/>
        {([["activities", "فعالیت‌ها و عملکرد ورزشی", sharing.shareActivities],
          ["recovery", "خواب و HRV", sharing.shareRecovery],
          ["health", "سلامت روزانه", sharing.shareHealth]] as const).map(([key, label, checked]) =>
          <label className="setting-row" key={key}><span>{label}</span><input type="checkbox" name={key} defaultChecked={checked}/></label>)}
        <Submit>ذخیره اشتراک‌گذاری</Submit>
      </form>
    </section>}
  </details>;
}
