import Link from "next/link";
import { ViewerSettings } from "./viewer-settings";
import { athleteProfile } from "../../../features/garmin/access";
import { GarminSettings } from "../../../features/garmin/settings";
import { ActionLink,PageHeading,Panel } from "../../../components/ui";
import { Feedback } from "../../../components/mvp-display";
import { ConfirmForm,Submit } from "../../../components/mvp-forms";
import { requireActiveUser } from "../../../lib/session";
import { listCoaches } from "../../../features/settings/service";
import { logout } from "../../logout/actions";
import { profileAction,coachAction,sharingAction } from "./actions";
export default async function SettingsPage({searchParams}:{searchParams:Promise<{access?:string;result?:string;garmin?:string}>}){
  const user=await requireActiveUser(),{access,result,garmin}=await searchParams;
  const membership=user.role==="ATHLETE"?await listCoaches({id:user.id,role:user.role,sessionVersion:user.sessionVersion}):null;
  const athlete=await athleteProfile(user);
  return <><Link className="v3-back" href="/more">بازگشت به بیشتر</Link><PageHeading title="تنظیمات" description="مدیریت حساب و دسترسی‌ها"/><Feedback result={result}/>
    {access==="denied"&&<p role="alert" className="feedback warning">دسترسی به فضای مشترک فعال نیست. حساب شخصی شما همچنان در دسترس است.</p>}
    <Panel title="حساب کاربری"><div className="setting-row"><div><h3>{user.displayName}</h3><p dir="ltr" className="muted">{user.email}</p></div><span>{user.role==="ATHLETE"?"ورزشکار":user.role==="COACH"?"مربی":"مشاهده‌گر"}</span></div>
      <p className="muted">نام کاربری <bdi>{user.username}</bdi></p>
      {user.role!=="VIEWER"&&<form action={profileAction}><input type="hidden" name="previousName" value={user.displayName}/><label className="field">نام نمایشی<input name="displayName" defaultValue={user.displayName} required maxLength={100}/></label><Submit>ذخیره نام</Submit></form>}
      <div className="setting-row"><span>رمز عبور</span><ActionLink href="/change-password">تغییر رمز</ActionLink></div>
    </Panel>
    {membership&&<Panel title="مدیریت دسترسی مربی">{!membership.coaches.length&&<p className="muted">حساب مربی توسط مدیر ایجاد نشده است.</p>}{membership.coaches.map(coach=><div key={coach.id} className="setting-row"><div><h3>{coach.displayName}</h3><p className="muted" dir="ltr">{coach.email}</p><p>{membership.active===coach.id?"دسترسی فعال":"بدون دسترسی"}{!coach.isActive?" · حساب غیرفعال":""}</p></div>{membership.active===coach.id?<ConfirmForm label="لغو دسترسی" question="دسترسی مربی به مسابقات و آنالیز بدنی قطع شود؟" action={coachAction}><input type="hidden" name="operation" value="revoke"/><input type="hidden" name="coachId" value={coach.id}/><input type="hidden" name="previousCoach" value={membership.active}/></ConfirmForm>:coach.isActive&&<ConfirmForm label="اعطای دسترسی" question="دسترسی مربی به مسابقات و آنالیز بدنی فعال شود؟" action={coachAction}><input type="hidden" name="operation" value="grant"/><input type="hidden" name="coachId" value={coach.id}/><input type="hidden" name="previousCoach" value={membership.active??""}/></ConfirmForm>}</div>)}</Panel>}
    {membership?.sharing&&<Panel title="اشتراک‌گذاری تحلیل‌ها با مربی"><p className="muted">فقط مشاهده برای مربی فعلی. فایل FIT، مسیر GPS، داده خام، اطلاعات اتصال و مدیریت همگام‌سازی به اشتراک گذاشته نمی‌شود. مجوز مسابقات و آنالیز بدنی طبق دسترسی فعلی باقی می‌ماند.</p><form action={sharingAction}><input type="hidden" name="assignmentId" value={membership.sharing.id}/><input type="hidden" name="version" value={membership.sharing.sharingVersion}/>{[["activities","فعالیت‌ها و عملکرد ورزشی",membership.sharing.shareActivities],["recovery","خواب و HRV",membership.sharing.shareRecovery],["health","سلامت روزانه",membership.sharing.shareHealth]].map(([key,label,checked])=><label className="setting-row" key={String(key)}><span>{String(label)}</span><input type="checkbox" name={String(key)} defaultChecked={Boolean(checked)}/></label>)}<Submit>ذخیره اشتراک‌گذاری</Submit></form></Panel>}
    {athlete&&<ViewerSettings actor={user}/>}
    <Panel title="نصب برنامه"><ActionLink href="/install">راهنمای نصب</ActionLink></Panel>
    {athlete&&<GarminSettings athleteId={athlete.id} result={garmin}/>}
    <Panel title="تنظیمات نمایش"><div className="setting-row"><span>زبان</span><span>فارسی</span></div><div className="setting-row"><span>تقویم</span><span>شمسی</span></div><div className="setting-row"><span>منطقه زمانی</span><span>تهران</span></div></Panel><form action={logout}><Submit className="button">خروج از حساب</Submit></form>
  </>;
}
