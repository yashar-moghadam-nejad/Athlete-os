import { visualSamples } from "../../lib/chart-data";
import { Icon } from "../../components/icon";
import { DateRangeSelector } from "../../components/date-range";
import { param, type RangeQuery } from "../../lib/analytics-range";
import { duration, pace } from "./format";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeading, Panel } from "../../components/ui";
import { ActivityShare } from "../../components/activity-share";
import { iso, number } from "../../lib/dates";
import { DayLabel, MetricCard, RawFields, Series, timeLabel } from "./display";
import { activity, at, list, num, object, type Metric, type Value } from "./metrics";
import { activityGroups, activityPageSize, missingActivityType, natural, readActivityDetail, readActivityHistory, type ActivityCard } from "./activity-read";
import type { AnalyticsAccess } from "./access";
import { activitySeries } from "./fit-series";

// Display translations only; never restrict or classify provider activity keys.
const localizedActivityTypes: Record<string, string> = {
  running: "دویدن", treadmill_running: "دویدن روی تردمیل", track_running: "دویدن در پیست",
  trail_running: "دویدن در طبیعت", indoor_running: "دویدن در فضای بسته",
  cycling: "دوچرخه‌سواری", road_biking: "دوچرخه‌سواری جاده", indoor_cycling: "دوچرخه‌سواری ثابت",
  mountain_biking: "دوچرخه‌سواری کوهستان", gravel_cycling: "دوچرخه‌سواری گراول",
  swimming: "شنا", lap_swimming: "شنا در استخر", open_water_swimming: "شنا در آب آزاد",
  strength_training: "تمرین قدرتی", yoga: "یوگا", pilates: "پیلاتس",
  walking: "پیاده‌روی", hiking: "پیمایش", hiit: "تمرین تناوبی شدید",
  elliptical: "الپتیکال", indoor_rowing: "روئینگ داخل سالن", multisport: "چندورزشی",
  triathlon: "سه‌گانه",
};
const activityTypeLabel = (key: string | null | undefined, names?: Record<string, string>) => {
  if (!key || key === missingActivityType) return "نوع فعالیت ثبت نشده";
  if (Object.hasOwn(localizedActivityTypes,key)) return localizedActivityTypes[key];
  return names && Object.hasOwn(names,key) ? names[key]+" ("+key+")" : key;
};
const activityNameOf = (row: ActivityCard) => {
  const name = at(row.data, "activityName");
  return typeof name === "string" && name.trim() ? name : null;
};

export function ActivitySummary({ row, data = row.data, compact = false }: { row: ActivityCard; data?: Value; compact?: boolean }) {
  const group = row.groupKey ?? "other", speed = num(at(data,"averageSpeed"));
  const fields: [string, string | number | null, string][] = [
    ["مدت",row.duration === null ? null : duration(row.duration),""],
    ...(group === "gym" && !(row.distance !== null && row.distance > 0) ? [] : [["مسافت",row.distance === null ? null : number(row.distance/(group === "swimming" ? 1 : 1000)),group === "swimming" ? "m" : "km"] as [string,string|null,string]]),
    ...(group === "running" || group === "swimming" ? [["ریتم",pace(speed,group === "swimming" ? 100 : 1000),group === "swimming" ? "min/100m" : "min/km"] as [string,string|null,string]] : []),
    ...(group === "cycling" ? [["سرعت",speed === null ? null : number(speed*3.6),"km/h"],["توان",num(at(data,"averagePower")),"W"]] as [string,string|number|null,string][] : []),
    ...(group === "gym" ? [["ست",num(at(data,"totalSets")),""],["تکرار",num(at(data,"totalReps")),""],["انرژی",num(at(data,"calories")),"kcal"]] as [string,number|null,string][] : []),
    ...(group === "swimming" ? [["SWOLF",num(at(data,"averageSWOLF")),""]] as [string,number|null,string][] : []),
    ["ضربان",num(at(data,"averageHR")),"bpm"],
  ];
  if (!compact && fields[1]?.[0] === "مسافت") [fields[0], fields[1]] = [fields[1], fields[0]];
  const available = fields.filter(([label, value]) => value !== null &&
    (!compact || ["مدت", "مسافت", "ریتم", "سرعت"].includes(label)));
  if (!available.length) return compact ? null : <p className="muted">اندازه‌گیری خلاصه ثبت نشده است.</p>;
  return <div className={compact ? "activity-metrics compact" : "activity-summary-grid"}>{available.map(([label,value,unit])=><span key={label}><small>{label}</small><bdi>{typeof value === "number" ? number(value) : value} {unit}</bdi></span>)}</div>;
}
export function ActivityLink({ row, context, typeNames }: { row: ActivityCard; context?: string; typeNames?: Record<string, string> }) {
  const group = row.groupKey ?? "other", label = activityTypeLabel(row.typeKey, typeNames), name = activityNameOf(row);
  return <Link className="panel garmin-activity" href={"/activities/" + row.sourceKey + (context ? "?" + new URLSearchParams({ context }) : "")} prefetch={false}>
    <span className={"garmin-sport sport-" + group}><Icon name={group}/></span>
    <div className="activity-content"><h3 dir="auto">{label}</h3>
      <span className="metric-note">{name && name !== label && <><bdi>{name}</bdi> · </>}{row.occurredAt ? timeLabel(row.occurredAt) : row.date && <DayLabel value={iso(row.date)}/>}</span><ActivitySummary row={row} compact/></div><span className="muted" aria-hidden="true">‹</span>
  </Link>;
}

export async function ActivitiesPage({ access, query }: { access: AnalyticsAccess; query: RangeQuery }) {
  const { to, range, anchor, search, type, group, page, options, typeNames, aggregate, rows } = await readActivityHistory(access, query);
  const queryString = (selectedGroup?: string, selectedType?: string, selectedPage?: number) => new URLSearchParams(
    Object.entries({ from: anchor, to, type: selectedType, group: selectedGroup, q: search, range,
      page: selectedPage === undefined ? undefined : String(selectedPage) })
      .filter((entry): entry is [string, string] => typeof entry[1] === "string" && entry[1] !== ""),
  );
  const pageUrl = (page: number) => "?" + queryString(group, type, page);
  return <><PageHeading title="تمرینات" description="تاریخچه تمرین و جزئیات هر جلسه"/>
    <DateRangeSelector query={query} section="activities"/>
    <div className="panel v3-activity-totals"><div><small>جلسه مستقل</small><strong>{number(aggregate._count)}</strong></div>
      <div><small>مدت ثبت‌شده</small><strong><bdi>{duration(aggregate._sum.duration)}</bdi></strong></div>
      <div><small>مسافت ثبت‌شده</small><strong><bdi>{aggregate._sum.distance === null ? "—" : number(aggregate._sum.distance / 1000) + " km"}</bdi></strong></div>
    </div>
    <form className="panel garmin-filter" aria-label="انتخاب نوع فعالیت">
      <input type="hidden" name="from" value={anchor}/><input type="hidden" name="to" value={to}/>
      <input type="hidden" name="range" value={range}/>
      {search && <input type="hidden" name="q" value={search}/>}
      <label className="field">نوع فعالیت<select name="type" defaultValue={type ?? ""}><option value="">همه فعالیت‌ها</option>
        {options.map(key => <option key={key} value={key}>{activityTypeLabel(key,typeNames)}</option>)}</select></label>
      <button className="button">نمایش</button>
    </form>
    <details open={Boolean(search || group) || undefined} className="v3-activity-filters"><summary>جستجو و فیلترهای بیشتر</summary>
      <form className="panel garmin-filter"><input type="hidden" name="from" value={anchor}/><input type="hidden" name="to" value={to}/>
        <input type="hidden" name="range" value={range}/>
        {type && <input type="hidden" name="type" value={type}/>}
        <label className="field">جستجوی فعالیت<input name="q" maxLength={100} defaultValue={search}/></label>
        <label className="field">گروه ورزش<select name="group" defaultValue={group ?? ""}><option value="">همه گروه‌ها</option>
          {Object.entries(activityGroups).map(([key, title]) => <option key={key} value={key}>{title}</option>)}</select></label>
        <button className="button">نمایش</button>
      </form>
      {(search || group) && <Link className="button" href={"?" + new URLSearchParams({from:anchor,to,range,...(type?{type}:{})})} prefetch={false}>پاک کردن فیلترهای بیشتر</Link>}
    </details>
    {rows.length ? rows.map(row => <ActivityLink key={row.sourceKey} row={row} typeNames={typeNames} context={queryString(group, type, page).toString()}/>)
      : <p className="panel">در این بازه جلسه مستقلی ثبت نشده است.</p>}
    <nav className="garmin-tabs" aria-label="صفحه‌بندی فعالیت‌ها">
      {aggregate._count > 0 && <span className="muted">صفحه {number(page)} از {number(Math.ceil(aggregate._count / activityPageSize))}</span>}
      {page > 1 && <Link className="button" href={pageUrl(page - 1)}>صفحه پیشین</Link>}
      {page * activityPageSize < aggregate._count && <Link className="button" href={pageUrl(page + 1)}>صفحه بعد</Link>}
    </nav>
  </>;
}

const fitMetrics = {
  heartRate: ["روند ضربان", "Heart Rate", "ضربان ثبت‌شده در طول جلسه", "bpm"],
  speed: ["سرعت", "Speed", "سرعت ثبت‌شده در طول جلسه", "m/s"],
  enhancedSpeed: ["سرعت", "Enhanced Speed", "سرعت ثبت‌شده با دقت بیشتر", "m/s"],
  power: ["توان", "Power", "توان ثبت‌شده در طول جلسه", "W"],
  cadence: ["کادنس", "Cadence", "نرخ حرکت دوره‌ای ثبت‌شده؛ واحد به نوع ورزش وابسته است", "cycles/min"],
  altitude: ["ارتفاع", "Altitude", "ارتفاع ثبت‌شده در طول جلسه", "m"],
  enhancedAltitude: ["ارتفاع", "Enhanced Altitude", "ارتفاع ثبت‌شده با دقت بیشتر", "m"],
  temperature: ["دما", "Temperature", "دمای ثبت‌شده حسگر", "°C"],
  depth: ["عمق", "Depth", "عمق ثبت‌شده در طول جلسه", "m"],
  verticalOscillation: ["نوسان عمودی", "Vertical Oscillation", "میزان حرکت عمودی بدن", "mm"],
  stanceTime: ["زمان تماس زمین", "Stance Time", "مدت تماس پا با زمین", "ms"],
} satisfies Record<string, Metric>;


function LocalTrack({ records }: { records: Value[] }) {
  const track = records.flatMap(row => {
    const lat = at(row, "positionLat"), lon = at(row, "positionLong");
    return typeof lat === "number" && typeof lon === "number" && Number.isFinite(lat) && Number.isFinite(lon) &&
      Math.abs(lat) <= 2 ** 30 && Math.abs(lon) <= 2 ** 31 ? [[lon, lat]] : [];
  });
  if (!track.length) return null;
  const [minX, maxX, minY, maxY] = track.reduce(([a,b,c,d], [x,y]) =>
    [Math.min(a,x), Math.max(b,x), Math.min(c,y), Math.max(d,y)], [Infinity,-Infinity,Infinity,-Infinity]);
  const points = track.filter((_, n) => n % Math.ceil(track.length / 3000) === 0 || n === track.length - 1)
    .map(([x,y]) => (12 + 576*(x-minX)/(maxX-minX||1)) + "," + (220 - 208*(y-minY)/(maxY-minY||1))).join(" ");
  return <Panel title="مسیر GPS"><p className="muted">نقاط جغرافیایی ثبت‌شده · نمایش محلی بدون سرویس نقشه</p>
    <svg className="garmin-track" viewBox="0 0 600 232" role="img" aria-label="مسیر نقاط ثبت‌شده فعالیت">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="3"/>
    </svg>
  </Panel>;
}

function SetTable({ values }: { values: Value[] }) {
  if (!values.length) return null;
  const cell = (value: Value, unit: string) => num(value) === null ? "—" : <bdi>{number(num(value)!)} {unit}</bdi>;
  return <section><h3>ست‌ها به ترتیب ثبت</h3><div className="garmin-table" tabIndex={0} role="region" aria-label="جدول داده‌ها">
    <table><thead><tr><th>ترتیب</th><th>نوع و گروه حرکت <bdi>(Set Type / Exercise Category)</bdi></th>
      <th>تکرار <bdi>(Repetitions)</bdi></th><th>وزنه <bdi>(Weight)</bdi></th><th>مدت اجرای ست یا استراحت <bdi>(Duration)</bdi></th>
    </tr></thead><tbody>{values.map((row, index) => <tr key={index}>
      <td>{number(index + 1)}</td><td><bdi>{[at(row, "setType"), at(row, "category"), at(row, "categorySubtype")]
        .filter(value => value !== undefined && value !== null).join(" · ") || "—"}</bdi></td>
      <td>{cell(at(row, "repetitions"), "")}</td><td>{cell(at(row, "weight"), "kg")}</td>
      <td>{cell(at(row, "duration"), "s")}</td>
    </tr>)}</tbody></table>
  </div></section>;
}

function FitZoneTable({ data }: { data: Value }) {
  const values = list(data);
  const fields = [
    ["timeInHrZone", "hrZoneHighBoundary", "ضربان قلب", "bpm"],
    ["timeInPowerZone", "powerZoneHighBoundary", "توان", "W"],
  ];
  return values.map((value, index) => <div key={index}>{fields.map(([duration, boundary, title, unit]) => {
    const times = list(at(value, duration)), upper = list(at(value, boundary));
    if (!times.length && !upper.length) return null;
    return <details key={duration}><summary>{title} · زون‌های ثبت‌شده در فایل FIT</summary>
      <div className="garmin-table" tabIndex={0} role="region" aria-label="جدول داده‌ها"><table><thead><tr><th>شاخص منبع</th><th>زمان حضور <bdi>(Time in Zone / s)</bdi></th>
        <th>مرز بالای ثبت‌شده <bdi>(Upper Boundary / {unit})</bdi></th></tr></thead>
        <tbody>{Array.from({ length: Math.max(times.length, upper.length) }, (_, index) =>
          <tr key={index}><td>{number(index)}</td>
            <td>{num(times[index]) === null ? "—" : number(num(times[index])!)}</td>
            <td>{num(upper[index]) === null ? "—" : number(num(upper[index])!)}</td></tr>)}</tbody>
      </table></div>
    </details>;
  })}</div>);
}

function RawSearch({ data, filter }: { data: Value; filter: string }) {
  const known = { ...activity, ...fitMetrics };
  if (!filter) return <RawFields data={data} known={known}/>;
  const matched: [string, Value][] = [];
  function find(value: Value, path: string[]) {
    if (matched.length >= 100) return;
    if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) find(child, [...path, key]);
    } else if (path.join(".").toLowerCase().includes(filter) || String(value).toLowerCase().includes(filter)) {
      matched.push([path.join("."), value]);
    }
  }
  find(data, []);
  return matched.length ? <RawFields data={Object.fromEntries(matched.filter((pair): pair is [string, Exclude<Value, undefined>] => pair[1] !== undefined))} known={known}/> :
    <p>مقداری با این عبارت پیدا نشد.</p>;
}

export async function ActivityDetail({ access, id, query }: { access: AnalyticsAccess; id: string; query: RangeQuery }) {
  const result = await readActivityDetail(access, id, query);
  if (!result) notFound();
  const allowRaw = access.owner;
  const { row, summary, detail, records, children, files, file, requestedHash, group, tab, decoded, metrics } = result;
  const context = param(query, "context")?.slice(0, 650);
  const linkQuery = (values: Record<string, string>) => "?" + new URLSearchParams({ ...values, ...(context ? { context } : {}) });
  const backHref = context ? "/activities?" + new URLSearchParams(context) : "/activities";
  const actual = list(at(decoded?.data, "recordMesgs"));
  const availableFitMetrics = Object.entries(fitMetrics).filter(([key])=>actual.some(sample=>typeof at(sample,key)==="number"));
  const childIds = list(at(detail?.data, "metadataDTO.childIds")).map(String);
  const related = [...children].sort((a, b) => {
    const order = (value: string) => childIds.includes(value) ? childIds.indexOf(value) : childIds.length;
    return order(a.sourceKey) - order(b.sourceKey);
  });
  const exactType = summary?.typeKey ?? row.typeKey;
  const metricSections = recordedMetricSections(metrics);
  const originalName = activityNameOf(summary ?? row);
  const local = at(row.data, "startTimeLocal") ?? at(row.data, "summaryDTO.startTimeLocal");
  const sections = [
    ["overview", "خلاصه"], ["charts", "نمودارها"], ["laps", "دورها و ست‌ها"],
    ["effort", "شدت تمرین"], ["raw", "اطلاعات کامل"],
  ].filter(([key])=>key!=="raw" || allowRaw);
  return <><Link className="v3-back" href={backHref} prefetch={false}>بازگشت به تمرینات</Link><PageHeading title={originalName ?? activityTypeLabel(exactType)} description={[activityTypeLabel(exactType),exactType,row.occurredAt ? timeLabel(row.occurredAt) : null].filter(Boolean).join(" · ")} action={access.owner ? <ActivityShare athleteId={access.athleteId} activityId={id}/> : undefined}/>
    {tab === "overview" && <ActivitySummary row={summary ?? row} data={metrics}/>}
    <nav className="garmin-tabs" aria-label="جزئیات فعالیت">{sections.map(([key, label]) =>
      <Link key={key} className="button" href={linkQuery({tab:key,...(requestedHash && file ? {file:file.hash} : {})})} prefetch={false}
        aria-current={tab === key ? "page" : undefined}>{label}</Link>)}</nav>
    {tab === "overview" && <><Panel title="خلاصه جلسه"><p className="metric-note">
        {activityTypeLabel(exactType)} · {detail ? "جزئیات ثبت‌شده در دسترس است" : "خلاصه موجود است؛ جزئیات هنوز دریافت نشده"}
        {typeof local === "string" && <> · زمان محلی منبع <bdi>{local}</bdi></>}
      </p></Panel>
      {metricSections.map(([title,keys])=><details key={title} className="panel v3-detail-disclosure"><summary>{title}</summary>
        <div className="garmin-grid">{keys.map(key=><MetricCard key={key} metric={activity[key]} value={metrics[key]}/>)}</div>
      </details>)}
      {(related.length > 0 || childIds.length > 0 || row.parentId) && <Panel title="بخش‌های چندورزشی">
        {row.parentId && <Link href={"/activities/" + row.parentId}>فعالیت اصلی</Link>}
        {related.map(child => <ActivityLink key={child.sourceKey} row={child} context={context}/>)}
        {childIds.filter(key => /^\d{1,20}$/.test(key) && !related.some(child => child.sourceKey === key)).map(key =>
          <p key={key}><Link href={"/activities/" + key}>بخش <bdi>{key}</bdi></Link></p>)}
      </Panel>}
    </>}
    {tab === "charts" && (actual.length ? <>{allowRaw&&<LocalTrack records={actual}/>}<div className="garmin-grid">
      {availableFitMetrics.map(([key, metric]) => {
        const speed = key === "speed" || key === "enhancedSpeed", paced = group === "running" || group === "swimming";
        const shown: Metric = speed ? [paced?"ریتم":"سرعت",metric[1],"تبدیل سرعت ثبت‌شده بر حسب متر بر ثانیه",paced?group==="swimming"?"min/100m":"min/km":"km/h"] : metric;
        const points=activitySeries(actual,key).map(p=>({...p,y:!speed||p.y===null?p.y:paced?p.y>0?(group==="swimming"?100:1000)/p.y/60:null:p.y*3.6}));
        return <Series key={key} metric={shown} points={visualSamples(points).map(p=>({...p,label:timeLabel(new Date(p.x))}))} sourceHref={points.length>1000?linkQuery({tab:"samples",metric:key,...(allowRaw && file?{file:file.hash}:{})}):undefined}/>;
      })}
    </div>{!availableFitMetrics.length && <p className="panel">برای نمونه‌های ثبت‌شده نمودار استاندارد تعریف نشده است.{allowRaw && <> <Link href={linkQuery({tab:"raw",...(file?{file:file.hash}:{})})}>اطلاعات کامل</Link></>}</p>}</> : <p className="panel">نمونه‌های زمانی FIT در دسترس نیستند.</p>)}
    {tab === "samples" && (()=>{
      const key=param(query,"metric")??"heartRate",definition=Object.hasOwn(fitMetrics,key)?fitMetrics[key as keyof typeof fitMetrics]:null;
      if(!definition)return <p className="panel">شاخص انتخاب‌شده معتبر نیست.</p>;
      const points=activitySeries(actual,key),page=Math.max(1,Math.min(natural(param(query,"page")),Math.ceil(points.length/100)||1));
      const href=(n:number)=>linkQuery({tab:"samples",metric:key,page:String(n),...(allowRaw && file?{file:file.hash}:{})});
      return <Panel title={"تمام نمونه‌های اصلی · "+definition[0]}><p className="metric-note">واحد اصلی منبع: {definition[3]} · {number(points.length)} نمونه · بدون نمونه‌برداری نمایشی</p><div className="garmin-table" tabIndex={0} role="region" aria-label="نمونه‌های اصلی"><table><thead><tr><th>زمان</th><th>{definition[0]} ({definition[3]})</th></tr></thead><tbody>{points.slice((page-1)*100,page*100).map((p,i)=><tr key={i}><td>{timeLabel(new Date(p.x))}</td><td>{p.y===null?"ثبت نشده":number(p.y)}</td></tr>)}</tbody></table></div><nav className="toolbar" aria-label="صفحه‌بندی نمونه‌ها">{page>1&&<Link className="button" href={href(page-1)}>قبلی</Link>}<bdi>{page} / {Math.ceil(points.length/100)||1}</bdi>{page*100<points.length&&<Link className="button" href={href(page+1)}>بعدی</Link>}<Link className="button" href={linkQuery({tab:"charts",...(allowRaw && file?{file:file.hash}:{})})}>بازگشت به نمودار</Link></nav></Panel>;
    })()}
    {tab === "laps" && <Panel title="جلسه‌ها، دورها، ست‌ها و رویدادها">
      <SetTable values={list(at(decoded?.data, "setMesgs"))}/>
      <LapTable values={list(at(decoded?.data,"lapMesgs"))} title="دورهای ثبت‌شده"/>
      <LapTable values={list(at(decoded?.data,"lengthMesgs"))} title="طول‌های شنا"/>
      <LapTable values={list(at(decoded?.data,"sessionMesgs"))} title="بخش‌ها و انتقال‌ها"/>
      {allowRaw && list(at(detail?.data, "splitSummaries")).length > 0 && <details><summary>خلاصه بخش‌ها</summary>
        <RawFields data={at(detail?.data, "splitSummaries")} known={activity}/></details>}
      {allowRaw && [["sessionMesgs", "جلسه‌ها و انتقال‌ها"], ["lapMesgs", "دورها"], ["setMesgs", "ست‌ها"],
        ["lengthMesgs", "طول‌های شنا"], ["eventMesgs", "رویدادها"]].map(([key, label]) => {
        const values = list(at(decoded?.data, key));
        return values.length ? <details key={key}><summary>{label} · {number(values.length)}</summary>
          <RawFields data={values} known={activity}/></details> : null;
      })}
      {!decoded && !list(at(detail?.data, "splitSummaries")).length && <p>اطلاعات تفکیکی در دسترس نیست.</p>}
    </Panel>}
    {tab === "effort" && <Panel title="شدت و زمان در زون‌ها">
      <div className="garmin-grid">{Object.entries(metrics).flatMap(([key, value]) => {
        const match = /^(hr|power)TimeInZone_(\d+)$/.exec(key);
        if (!match || num(value) === null) return [];
        const metric: Metric = ["زون " + (match[1] === "hr" ? "ضربان " : "توان ") + number(+match[2]),
          key, "مدت حضور در محدوده شدت ثبت‌شده برای جلسه", "s"];
        return [<MetricCard key={key} metric={metric} value={value}/>];
      })}</div>
      <FitZoneTable data={at(decoded?.data, "timeInZoneMesgs")}/>
      <p className="muted">مرزهای فعلی حساب برای محاسبه زون‌های فعالیت گذشته استفاده نمی‌شوند.</p>
    </Panel>}
    {tab === "raw" && <Panel title="اطلاعات کامل فعالیت">
      <form className="garmin-filter"><input type="hidden" name="tab" value="raw"/>{context&&<input type="hidden" name="context" value={context}/>}
        {file && <input type="hidden" name="file" value={file.hash}/>}
        <label className="field">جستجوی نام یا مقدار<input name="q" maxLength={100} defaultValue={param(query, "q")}/></label>
        <button className="button">جستجو</button>
      </form>
      {records.map(record => <details key={record.dataset}><summary>{record.dataset === "detail" ? "جزئیات منبع گارمین" : "خلاصه فهرست گارمین"}</summary>
        <RawSearch data={record.data} filter={(param(query, "q") ?? "").slice(0,100).toLowerCase()}/>
      </details>)}
      {decoded && <details><summary>پیام‌های FIT</summary>
        <RawSearch data={param(query, "q") ? decoded.data : Object.fromEntries(Object.entries(object(decoded.data))
          .filter(([key]) => key !== "recordMesgs"))} filter={(param(query, "q") ?? "").slice(0,100).toLowerCase()}/>
        {!param(query, "q") && <details><summary>نمونه‌های زمانی FIT · صفحه {number(Math.max(1,natural(param(query, "page"))))}</summary>
          <RawFields data={actual.slice((Math.max(1,natural(param(query, "page")))-1)*100, Math.max(1,natural(param(query, "page")))*100)} known={fitMetrics}/>
          {actual.length > Math.max(1,natural(param(query, "page")))*100 && <Link href={linkQuery({tab:"raw",file:file!.hash,page:String(Math.max(1,natural(param(query, "page")))+1)})}>نمونه‌های بعدی</Link>}
        </details>}
      </details>}
      {files.map(item => <p key={item.hash}><a className="button" href={"/garmin/activities/" + id + "/fit/" + item.hash}>دریافت فایل اصلی FIT</a>
        {" · "}<Link href={linkQuery({tab:"raw",file:item.hash})}>نسخه {timeLabel(item.fetchedAt)}</Link>
        {" · "}{item.status === "decoded" ? "رمزگشایی شده" : "خطای رمزگشایی"}</p>)}
    </Panel>}
  </>;
}

// The source's actual measurements determine which sections are visible, not a
// four-sport allowlist. Exact activity identity is kept separately from metric layout.
function recordedMetricSections(metrics: Record<string, Value>): [string, (keyof typeof activity)[]][] {
  type Key = keyof typeof activity;
  const groups: [string, Key[]][] = [
    ["زمان، مسافت و سرعت",["duration","movingDuration","elapsedDuration","distance","averageSpeed","maxSpeed","avgGradeAdjustedSpeed"]],
    ["ضربان قلب و اثر تمرین",["averageHR","maxHR","minHR","trainingEffect","anaerobicTrainingEffect","activityTrainingLoad","trainingEffectLabel","lactateThresholdHeartRate"]],
    ["دینامیک دویدن",["averageRunCadence","maxRunCadence","strideLength","groundContactTime","verticalOscillation","verticalRatio","groundContactBalanceLeft"]],
    ["توان و رکاب‌زدن",["averagePower","maxPower","normalizedPower","intensityFactor","trainingStressScore","averageBikeCadence","maxBikeCadence","totalWork","seatedTime","standingTime"]],
    ["شنا و حرکت دست یا پارو",["averageSWOLF","poolLength","numberOfActiveLengths","totalNumberOfStrokes","averageSwimCadence","maxSwimCadence","averageStrokeCadence","averageStrokeDistance"]],
    ["ست‌ها و تکرارها",["totalSets","totalReps"]],
    ["ارتفاع و عمق",["elevationGain","elevationLoss","avgVerticalSpeed","maxDepth","bottomTime"]],
    ["انرژی، شرایط و احساس تمرین",["calories","averageTemperature","waterEstimated","perceivedWorkoutEffort","directWorkoutFeel","differenceStress"]],
  ];
  const assigned = new Set(groups.flatMap(([,keys])=>keys));
  groups.push(["سایر شاخص‌های ثبت‌شده",(Object.keys(activity) as Key[]).filter(key=>!assigned.has(key))]);
  return groups.map(([title,keys]):[string,Key[]]=>[title,keys.filter(key=>{
    const value = metrics[key];
    return typeof value === "number" && Number.isFinite(value) || typeof value === "string" && value.trim().length > 0;
  })]).filter(([,keys])=>keys.length>0);
}

function LapTable({values,title}:{values:Value[];title:string}) {
  if(!values.length)return null;
  return <section><h3>{title}</h3><div className="garmin-table" tabIndex={0} role="region" aria-label="جدول داده‌ها"><table><thead><tr><th>ترتیب</th><th>مدت</th><th>مسافت (m)</th><th>ضربان (bpm)</th><th>تعداد حرکت</th><th>نوع ثبت‌شده</th></tr></thead><tbody>{values.map((row,i)=><tr key={i}><td>{number(i+1)}</td><td><bdi>{duration(num(at(row,"totalTimerTime")))}</bdi></td><td>{num(at(row,"totalDistance"))??"—"}</td><td>{num(at(row,"avgHeartRate"))??"—"}</td><td>{num(at(row,"totalStrokes"))??"—"}</td><td>{String(at(row,"swimStroke")??at(row,"sport")??"—")}</td></tr>)}</tbody></table></div></section>;
}
