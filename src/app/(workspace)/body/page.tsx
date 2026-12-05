import { DateRangeSelector } from "../../../components/date-range";
import { BodySummary } from "../../../features/workspace/body";
import { resolveAnalyticsRange, type RangeQuery } from "../../../lib/analytics-range";
import Link from "next/link";
import { PageHeading,Panel,EmptyState } from "../../../components/ui";
import { Feedback } from "../../../components/mvp-display";
import { ConfirmForm } from "../../../components/mvp-forms";
import { sharedPage } from "../../../lib/read-shared";
import { pretty,today } from "../../../lib/dates";
import { readBody } from "../../../features/body/service";
import { PaperForm } from "../../../features/body/paper-form";
import { LatestReport,TrendsReport,CompareReport } from "../../../features/body/reports";
import { display,specs } from "../../../features/body/fields";
import { deleteBody } from "./actions";

const tabs=[["overview","آخرین آنالیز"],["trends","روندها"],["history","سوابق"],["compare","مقایسه"]] as const;
export default async function BodyPage({searchParams}:{searchParams:Promise<RangeQuery & {tab?:string;edit?:string;id?:string;result?:string}>}){
  const query=await searchParams;
  const {rows,canEdit}=await sharedPage(readBody),latest=rows[0];
  const tab=query.tab==="new"&&canEdit?"new":tabs.some(([key])=>key===query.tab)?query.tab:"overview";
  const edit=canEdit&&query.edit?rows.find(row=>row.id===query.edit):undefined;
  const selected=query.id?rows.find(row=>row.id===query.id):latest;
  const trendQuery={...query,tab:"trends",range:query.range??"year",from:query.from??latest?.testDate};
  const trendRange=resolveAnalyticsRange(trendQuery,"body");
  const trendRows=rows.filter(row=>row.testDate>=trendRange.from&&row.testDate<=trendRange.to);
  if(tab==="new"||edit)return <><PageHeading title={edit?"ویرایش آنالیز بدنی":"ثبت آنالیز بدنی"} description="فرم دیجیتال مطابق برگه دستگاه" action={<Link className="button" href="/body?tab=history">بازگشت به سوابق</Link>}/><PaperForm key={edit?.id??"new"} row={edit} previous={latest} now={today()}/></>;
  return <><Link className="v3-back" href="/performance">بازگشت به پیشرفت</Link><PageHeading title="آنالیز بدنی" description="اندازه‌گیری‌ها، سوابق و روند تغییرات" action={canEdit&&<Link className="button primary" href="/body?tab=new">+ ثبت آنالیز</Link>}/><div className="body-tabs" aria-label="بخش‌های آنالیز بدنی">{tabs.map(([key,label])=><Link key={key} href={"/body?tab="+key} aria-current={tab===key?"page":undefined}>{label}</Link>)}</div><Feedback result={query.result}/>
  {!rows.length?<Panel><EmptyState title="هنوز آنالیزی ثبت نشده است" description={canEdit?"اولین تست را از روی برگه وارد کنید.":"پس از ثبت توسط ورزشکار، گزارش‌ها نمایش داده می‌شوند."} action={canEdit&&<Link className="button primary" href="/body?tab=new">ثبت اولین تست</Link>}/></Panel>:tab==="history"?<Panel title="سوابق ثبت‌شده"><div className="body-table-scroll" tabIndex={0} role="region" aria-label="جدول آنالیز بدنی"><table className="body-data-table"><thead><tr><th>تاریخ / زمان</th><th>دستگاه</th><th>Weight</th><th>PBF</th><th>SMM</th><th>Score</th><th>عملیات</th></tr></thead><tbody>{rows.map(row=><tr key={row.id}><th>{pretty(row.testDate)}<small dir="ltr">{row.testTime??"—"}</small></th><td>{row.device}</td>{["weight","pbf","smm","score"].map(key=><td key={key}>{display(row.values,key)}</td>)}<td><div className="mini-actions"><Link className="button" href={"/body?tab=overview&id="+row.id}>مشاهده</Link>{canEdit&&<><Link className="button" href={"/body?edit="+row.id}>ویرایش</Link><ConfirmForm action={deleteBody} label="حذف" question="این تست از سوابق و تحلیل روند حذف شود؟"><input type="hidden" name="operation" value="delete"/><input type="hidden" name="id" value={row.id}/><input type="hidden" name="version" value={row.version}/></ConfirmForm></>}</div></td></tr>)}</tbody></table></div></Panel>:tab==="trends"?<><DateRangeSelector query={trendQuery} section="body"/>
    {trendRows.length ? <TrendsReport key={trendRange.from+":"+trendRange.to} rows={trendRows}/> : <p className="panel">در بازه انتخاب‌شده اندازه‌گیری ثبت نشده است.</p>}</>:tab==="compare"?<CompareReport key={latest.id+":"+latest.version} rows={rows}/>:selected?<>{selected.id!==latest.id&&<p className="feedback warning">در حال مشاهده تست قبلی هستید. <Link href="/body">آخرین تست</Link></p>}<BodySummary rows={rows.slice(rows.indexOf(selected),rows.indexOf(selected)+2)} detail/>
    <details className="v3-date-custom"><summary>جزئیات اندازه‌گیری و تحلیل بخشی</summary><LatestReport row={selected}/></details><details className="panel"><summary>تمام مقادیر ثبت‌شده برگه</summary><div className="body-table-scroll" tabIndex={0} role="region" aria-label="جدول آنالیز بدنی"><table className="body-data-table"><tbody>{Object.entries(selected.values).map(([key,value])=><tr key={key}><th>{specs.get(key)?.label??key}{specs.get(key)?.unit?" ("+specs.get(key)?.unit+")":""}</th><td>{value}</td></tr>)}</tbody></table></div></details></>:<p className="muted">آنالیز موردنظر پیدا نشد.</p>}
  </>;
}
