import Link from "next/link";
import { requireActiveUser } from "../../../lib/session";
import { PageHeading,Panel,EmptyState } from "../../../components/ui";
import { Feedback,RaceSummary } from "../../../components/mvp-display";
import { today,number } from "../../../lib/dates";
import { formatDuration } from "../../../lib/validation";
import { sharedPage } from "../../../lib/read-shared";
import { readRaces,splitRaces } from "../../../features/races/service";
import { AddRace,RaceControls } from "../../../features/races/forms";
import type { Race } from "@prisma/client";
function RaceCard({row,now,active,canEdit}:{row:Race;now:string;active:boolean;canEdit:boolean}){
  return <article className="race-card"><RaceSummary race={row} now={now}/>
    <div className="race-details">{row.distanceM!==null&&<p>مسافت: {number(row.distanceM/1000)} کیلومتر</p>}{row.distanceNotes&&<p>{row.distanceNotes}</p>}{row.targetFinishSeconds!==null&&<p>زمان هدف: <bdi>{formatDuration(row.targetFinishSeconds)}</bdi></p>}{row.actualFinishSeconds!==null&&<p>نتیجه: <bdi>{formatDuration(row.actualFinishSeconds)}</bdi></p>}{canEdit&&row.notes&&<p className="session-notes">{row.notes}</p>}{row.officialUrl&&<a className="accent" href={row.officialUrl} target="_blank" rel="noreferrer noopener">وب‌سایت رسمی</a>}</div>{canEdit&&<details className="v3-detail-disclosure"><summary>مدیریت مسابقه</summary><RaceControls row={row} now={now} active={active}/></details>}
  </article>;
}
export default async function RacesPage({searchParams}:{searchParams:Promise<{result?:string}>}){
  const canEdit=(await requireActiveUser()).role!=="VIEWER";
  const {result}=await searchParams,now=today();
  const {active,history,primary,featured}=splitRaces(await sharedPage(readRaces),now);
  return <><Link className="v3-back" href="/more">بازگشت به بیشتر</Link><PageHeading title="مسابقات" description="اهداف ورزشی، مسابقات پیش رو و سوابق" action={canEdit&&<AddRace now={now}/>}/><Feedback result={result}/>
    <Panel title={primary?"هدف اصلی":"نزدیک‌ترین مسابقه"}>{featured?<RaceCard row={featured} now={now} canEdit={canEdit} active/>:<EmptyState title="هنوز مسابقه فعالی وجود ندارد" description={canEdit?"برای شروع یک مسابقه جدید تعریف کنید.":"پس از ثبت توسط ورزشکار، اینجا نمایش داده می‌شود."} action={canEdit&&<AddRace now={now}/>}/>}</Panel>
    {active.some(row=>row.id!==featured?.id)&&<Panel title="سایر مسابقات پیش رو">{active.filter(row=>row.id!==featured?.id).map(row=><RaceCard key={row.id} row={row} now={now} canEdit={canEdit} active/>)}</Panel>}
    <details className="panel v3-detail-disclosure"><summary>سوابق مسابقات</summary>{history.length?history.map(row=><RaceCard key={row.id} row={row} now={now} canEdit={canEdit} active={false}/>):<EmptyState title="سابقه‌ای ثبت نشده" description="مسابقات گذشته و نتایج در این بخش نگهداری می‌شوند."/>}</details></>;
}
