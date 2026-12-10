import {requireActor} from "../../lib/domain";
import {ConfirmForm} from "../../components/mvp-forms";
import {listConnections} from "./credentials";
import {revokeIntegration} from "./actions";
import {CreateIntegrationForm} from "./create-form";
import {labels} from "./labels";
import {isDataset} from "./registry";
import {datasetLabels,datasets,v2Scope} from "./v2/scopes";
import {liveV2Enabled} from "./v2/activation";

const format=new Intl.DateTimeFormat("fa-IR",{timeZone:"Asia/Tehran",dateStyle:"short",timeStyle:"short"});
const stamp=(d:Date|null)=>d?format.format(d):"—";
export async function IntegrationSettings(){
 const {credentials,events}=await listConnections(await requireActor());
 const scopedLabels=new Map<string,string>([...Object.entries(labels),...datasets.map(d=>[v2Scope(d),datasetLabels[d]] as const)]);
 const active=(c:typeof credentials[number])=>c.active;
 const operations:Record<string,string>={status:"وضعیت",datasets:"فهرست داده‌ها",describe:"مشخصات داده",query:"درخواست تحلیل",create:"ایجاد کلید",revoke:"لغو کلید",emergency:"قطع اضطراری"};
 const outcomes:Record<string,string>={ok:"موفق",denied:"غیرمجاز",invalid:"نامعتبر",too_dense:"بازه پرتراکم",too_large:"پاسخ بیش از حد"};
 return <details className="panel v3-detail-disclosure"><summary>اتصال هوش مصنوعی</summary>
  <p>فقط خواندنی · {credentials.some(active)?"اتصال فعال":"بدون اتصال فعال"}</p>
  <p className="muted">افزونه فقط داده‌های مجاز را می‌خواند. کلید گارمین، مسیر GPS و فایل FIT قابل دریافت نیستند. اطلاعات واقعی به‌صورت پیش‌فرض غیرفعال است.</p>
  {credentials.some(active)&&<ConfirmForm label="قطع اضطراری همه اتصال‌ها" question="تمام کلیدها فوراً لغو شوند؟" action={revokeIntegration}><input type="hidden" name="operation" value="emergency"/></ConfirmForm>}
  {credentials.map(c=><section className="v3-setting-group" key={c.id}>
   <h3>{c.name}</h3><p>V{c.version} · {active(c)?"فعال":c.revokedAt?"لغوشده":"منقضی"} · {c.mode==="synthetic"?"آزمایشی":"واقعی"}</p>
   <p className="muted">مجوزها: {c.scopes.flatMap(d=>scopedLabels.has(d)?[scopedLabels.get(d)]:[]).join("، ")||"هیچ‌کدام"}</p>
   <p className="muted">اعتبار تا: {stamp(c.expiresAt)} · آخرین استفاده: {stamp(c.lastAccessAt)}</p>
   {active(c)&&<ConfirmForm label="لغو کلید" question="دسترسی این اتصال قطع شود؟" action={revokeIntegration}>
    <input type="hidden" name="operation" value="revoke"/><input type="hidden" name="id" value={c.id}/>
   </ConfirmForm>}
  </section>)}
  <details><summary>ایجاد اتصال جدید</summary><CreateIntegrationForm allowLiveV2={liveV2Enabled()}/></details>
  <details><summary>سوابق دسترسی (۵۰ رویداد اخیر)</summary>
   {!events.length&&<p className="muted">رویدادی ثبت نشده است.</p>}
   {events.map(e=><div key={e.id} className="setting-row"><div>{e.credential.name} · {operations[e.operation.replace(/^v2\./,"")]??"عملیات"}
    {isDataset(e.dataset)?" · "+labels[e.dataset]:e.dataset&&scopedLabels.has("v2:"+e.dataset)?" · "+scopedLabels.get("v2:"+e.dataset):""}<p className="muted">{stamp(e.at)}</p></div><span>{outcomes[e.outcome]??"نامشخص"}</span></div>)}
  </details>
 </details>;
}
