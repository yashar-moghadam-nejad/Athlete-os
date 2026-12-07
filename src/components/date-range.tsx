import { RangeInputs } from "./range-inputs";
import Link from "next/link";
import { diff, plus, pretty, today } from "../lib/dates";
import { resolveAnalyticsRange, type RangeQuery } from "../lib/analytics-range";

const presets = [["day", "روز"], ["week", "هفته"], ["month", "ماه"], ["quarter", "سه ماه"], ["half", "شش ماه"], ["year", "سال"]] as const;
const activityPresets = [["all", "تمام تاریخچه"], ...presets] as const;
const chartPresets = [...presets, ["all", "تاریخچه سال‌به‌سال"]] as const;
const rangeKeys = new Set(["range", "from", "to", "calendar", "page"]);
export function DateRangeSelector({ query, section }: { query: RangeQuery; section: string }) {
  const r = resolveAnalyticsRange(query, section);
  const unbounded = r.range === "all" && section === "activities";
  const fields = Object.entries(query).filter((entry): entry is [string, string] =>
    typeof entry[1] === "string" && !rangeKeys.has(entry[0]));
  const href = (range: string, from?: string) => {
    const p = new URLSearchParams(fields);
    p.set("range", range);
    if (from) {
      p.set("from", from);
      if (range === "custom") p.set("to", plus(from, diff(r.to, r.from)));
    }
    return "?" + p;
  };
  return <section className="v3-date-range" aria-label="انتخاب بازه تاریخ">
    <nav className="range-presets" aria-label="بازه‌های آماده">{(section === "activities" ? activityPresets : chartPresets).map(([value, name]) =>
      <Link key={value} className="button" aria-current={r.range === value ? "page" : undefined}
        href={href(value, r.anchor)} prefetch={false}>{name}</Link>)}</nav>
    <div className="range-nav">
      {!unbounded && r.previous >= "1980-01-01" && <Link className="button" href={href(r.range, r.previous)} prefetch={false}>بازه قبل</Link>}
      {!unbounded && <Link className="button" href={href(r.range)} prefetch={false}>بازه جاری</Link>}
      {!unbounded && r.next <= today() && <Link className="button" href={href(r.range, r.next)} prefetch={false}>بازه بعد</Link>}
      <span className="muted">{unbounded ? "تمام تاریخچه" : <>{pretty(r.from)} — {pretty(r.to)}{r.partial ? " · دوره جاری ناقص" : ""}</>}</span>
    </div>
    <details className="v3-date-custom" open={r.range === "custom" || Boolean(r.error) || undefined}>
      <summary>بازه سفارشی</summary>
      <form className="panel garmin-filter">
        {fields.map(([name, value]) => <input key={name} type="hidden" name={name} value={value}/>)}
        <input type="hidden" name="range" value="custom"/>
        <RangeInputs key={r.from + r.to} from={r.from} to={r.to}/>
        <button className="button">نمایش بازه</button>
      </form>
    </details>
    {r.error && <p role="alert" className="feedback warning">{r.error}</p>}
  </section>;
}
