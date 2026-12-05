import Link from "next/link";
import { jalali, pretty, today } from "../lib/dates";
import { resolveAnalyticsRange, type RangeQuery } from "../lib/analytics-range";
export function DateRangeSelector({ query, section }: { query: RangeQuery; section: string }) {
  const r = resolveAnalyticsRange(query, section);
  const href = (from?: string) => { const p = new URLSearchParams(); for (const [k,v] of Object.entries(query)) if(typeof v === "string" && !["from","to","calendar","page"].includes(k)) p.set(k,v); p.set("range",r.range); if(from){p.set("from",from); if(r.range === "custom")p.set("to",from);} return "?"+p; };
  return <section aria-label="انتخاب بازه تاریخ">
    <div className="range-nav"><Link className="button" href={href(r.previous)}>بازه قبل</Link><Link className="button" href={href()}>بازه جاری</Link>{r.next <= today() && <Link className="button" href={href(r.next)}>بازه بعد</Link>}<span className="muted">{pretty(r.from)} — {pretty(r.to)}{r.partial ? " · دوره جاری ناقص" : ""}</span></div>
    <form className="panel garmin-filter">
      {Object.entries(query).filter(([k,v])=>typeof v==="string" && !["range","from","to","calendar","page"].includes(k)).map(([k,v])=><input key={k} type="hidden" name={k} value={v as string}/>)}
      <label className="field">بازه<select name="range" defaultValue={r.range}>{[["day","روز"],["week","هفته"],["month","ماه"],["half","شش ماه"],["year","سال"],["custom","سفارشی"]].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
      <label className="field">تقویم ورود<select name="calendar" defaultValue="persian"><option value="persian">شمسی</option><option value="gregorian">میلادی</option></select></label>
      <label className="field">تاریخ مبنا / شروع<input name="from" defaultValue={jalali(r.anchor)} dir="ltr" placeholder="1405-09-14" required/></label>
      <label className="field">پایان سفارشی<input name="to" defaultValue={jalali(r.to)} dir="ltr" placeholder="1405-09-14"/></label>
      <button className="button">نمایش</button>
    </form>{r.error && <p role="alert" className="feedback warning">{r.error}</p>}
  </section>;
}
