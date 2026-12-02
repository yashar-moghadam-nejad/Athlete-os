import { athleteProfile } from "../../../features/garmin/access";
import { GarminSettings } from "../../../features/garmin/settings";
import { ActionLink,PageHeading,Panel } from "../../../components/ui";
import { Feedback } from "../../../components/mvp-display";
import { ConfirmForm,Submit } from "../../../components/mvp-forms";
import { requireActiveUser } from "../../../lib/session";
import { listCoaches } from "../../../features/settings/service";
import { logout } from "../../logout/actions";
import { profileAction,coachAction } from "./actions";
export default async function SettingsPage({searchParams}:{searchParams:Promise<{access?:string;result?:string;garmin?:string}>}){
  const user=await requireActiveUser(),{access,result,garmin}=await searchParams;
  const membership=user.role==="ATHLETE"?await listCoaches({id:user.id,role:user.role,sessionVersion:user.sessionVersion}):null;
  const athlete=await athleteProfile(user);
  return <><PageHeading title="تنظیمات" description="مدیریت حساب و دسترسی‌ها"/><Feedback result={result}/>
    {access==="denied"&&<p role="alert" className="feedback warning">دسترسی به فضای مشترک فعال نیست. حساب شخصی شما همچنان در دسترس است.</p>}
    <Panel title="حساب کاربری"><div className="setting-row"><div><h3>{user.displayName}</h3><p dir="ltr" className="muted">{user.email}</p></div><span>{user.role==="ATHLETE"?"ورزشکار":"مربی"}</span></div>
      <form action={profileAction}><input type="hidden" name="previousName" value={user.displayName}/><label className="field">نام نمایشی<input name="displayName" defaultValue={user.displayName} required maxLength={100}/></label><Submit>ذخیره نام</Submit></form>
      <div className="setting-row"><span>رمز عبور</span><ActionLink href="/change-password">تغییر رمز</ActionLink></div>
    </Panel>
    {membership&&<Panel title="مدیریت دسترسی مربی">{!membership.coaches.length&&<p className="muted">حساب مربی توسط مدیر ایجاد نشده است.</p>}{membership.coaches.map(coach=><div key={coach.id} className="setting-row"><div><h3>{coach.displayName}</h3><p className="muted" dir="ltr">{coach.email}</p><p>{membership.active===coach.id?"دسترسی فعال":"بدون دسترسی"}{!coach.isActive?" · حساب غیرفعال":""}</p></div>{membership.active===coach.id?<ConfirmForm label="لغو دسترسی" question="دسترسی مربی به مسابقات و آنالیز بدنی قطع شود؟" action={coachAction}><input type="hidden" name="operation" value="revoke"/><input type="hidden" name="coachId" value={coach.id}/><input type="hidden" name="previousCoach" value={membership.active}/></ConfirmForm>:coach.isActive&&<ConfirmForm label="اعطای دسترسی" question="دسترسی مربی به مسابقات و آنالیز بدنی فعال شود؟" action={coachAction}><input type="hidden" name="operation" value="grant"/><input type="hidden" name="coachId" value={coach.id}/><input type="hidden" name="previousCoach" value={membership.active??""}/></ConfirmForm>}</div>)}</Panel>}
    {athlete&&<GarminSettings athleteId={athlete.id} result={garmin}/>}
    <Panel title="تنظیمات نمایش"><div className="setting-row"><span>زبان</span><span>فارسی</span></div><div className="setting-row"><span>تقویم</span><span>شمسی</span></div><div className="setting-row"><span>منطقه زمانی</span><span>تهران</span></div></Panel><form action={logout}><Submit className="button">خروج از حساب</Submit></form>
  </>;
}
