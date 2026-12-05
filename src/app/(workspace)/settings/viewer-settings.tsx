import { ConfirmForm, Submit } from "../../../components/mvp-forms";
import { listViewers, viewerGrants } from "../../../features/settings/viewers";
import type { Actor } from "../../../lib/domain";
import { viewerAction } from "./actions";

export async function ViewerSettings({ actor }: { actor: Actor }) {
  const viewers = await listViewers(actor);
  return <details className="panel v3-detail-disclosure"><summary>مدیریت دسترسی مشاهده‌گر</summary>
    <p className="muted">نام کاربری حساب مشاهده‌گر را وارد کنید. پس از افزودن حساب، بخش‌هایی را که می‌خواهید به اشتراک بگذارید انتخاب کنید.</p>
    <form action={viewerAction}>
      <input type="hidden" name="operation" value="assign"/>
      <label className="field">نام کاربری مشاهده‌گر<input name="username" dir="ltr" autoComplete="off" required maxLength={48}/></label>
      <Submit>افزودن مشاهده‌گر</Submit>
    </form>
    {viewers.map(viewer => {
      const identity = <><input type="hidden" name="viewerUserId" value={viewer.viewerUserId}/><input type="hidden" name="version" value={viewer.version}/></>;
      return <section className="v3-setting-group" key={viewer.viewerUserId}>
        <h3><bdi>{viewer.viewer.username}</bdi></h3>
        <p className="muted">{viewer.revokedAt ? "دسترسی لغو شده" : viewer.viewer.isActive ? "دسترسی فقط خواندنی" : "حساب غیرفعال"}</p>
        {!viewer.revokedAt && <><form action={viewerAction}>{identity}
          <input type="hidden" name="operation" value="update"/>
          {viewerGrants.map(([key, label]) => <label key={key} className="setting-row">{label}<input type="checkbox" name={key} defaultChecked={viewer[key]} disabled={!viewer.viewer.isActive}/></label>)}
          {viewer.viewer.isActive && <Submit>ذخیره دسترسی‌ها</Submit>}
        </form>
        <ConfirmForm label="لغو دسترسی" question="دسترسی مشاهده‌گر به تمام بخش‌ها قطع شود؟" action={viewerAction}>
          {identity}<input type="hidden" name="operation" value="revoke"/>
        </ConfirmForm></>}
        {viewer.revokedAt && viewer.viewer.isActive && <form action={viewerAction}>{identity}
          <input type="hidden" name="operation" value="restore"/><Submit>فعال کردن دوباره</Submit>
        </form>}
      </section>;
    })}
  </details>;
}
