import { number, pretty, validISO } from "../../lib/dates";
import { duration } from "./format";
import { categories, type Metric, type Value } from "./metrics";

export const dateLabel = (date: Date) => pretty(date.toISOString().slice(0, 10));
const tehranTimestamp = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  timeZone: "Asia/Tehran", dateStyle: "medium", timeStyle: "short",
});
export const timeLabel = (date: Date) => tehranTimestamp.format(date);

export function GarminNav() { return null; }

export function MetricCard({ metric, value, note }: { metric: Metric; value: Value; note?: string }) {
  const [title, english, description, sourceUnit] = metric;
  const unit = sourceUnit === "m/s" ? "km/h" : sourceUnit;
  if(sourceUnit === "m/s" && typeof value === "number") value *= 3.6;
  const formatted = typeof value === "number" && Number.isFinite(value) ? unit === "s" ? /Sleep|Naps/.test(english) ? `${number(Math.floor(value/3600))} ساعت ${number(Math.floor(value%3600/60))} دقیقه` : duration(value) : value.toLocaleString("fa-IR",{maximumFractionDigits:1}) : typeof value === "string" ? Object.hasOwn(categories, value) ? categories[value] : value : null;
  return <article className="panel garmin-metric">
    <h3>{title}</h3><p className="garmin-value">{formatted === null ? <small>ثبت نشده</small> : <bdi>{formatted} <small>{unit === "s" ? /Sleep|Naps/.test(english) ? "" : "hh:mm:ss" : unit}</small></bdi>}</p>
    {unit === "/100" && typeof value === "number" && value>=0 && value<=100 && <meter className="score-meter" min={0} max={100} value={value} aria-label={title}/> }
    {note && <p className="metric-note">{note}</p>}
    <details className="metric-info"><summary aria-label={"درباره " + title}>درباره شاخص</summary><p>{description}</p><small dir="ltr">{english}</small></details>
  </article>;
}

export { Series, type Point } from "../../components/series";

export function RawFields({ data, known = {} }: { data: Value; known?: Record<string, Metric> }) {
  if (data === undefined || data === null) return null;
  if (typeof data !== "object") return <bdi>{String(data)}</bdi>;
  return <dl className="garmin-raw">{Object.entries(data).map(([key, value]) => {
    const field = Object.hasOwn(known, key) ? known[key] : undefined;
    return <div key={key}><dt>{field ? <>{field[0]} <bdi>{field[1]}</bdi> <small>{field[2]} <bdi>{field[3]}</bdi></small></> :
      <><bdi>{key}</bdi> <small>توضیح فارسی تعریف نشده</small></>}</dt>
      <dd>{value && typeof value === "object" ? <details><summary>نمایش مقادیر</summary><RawFields data={value} known={known}/></details> : <bdi>{value === null ? "—" : String(value)}</bdi>}</dd>
    </div>;
  })}</dl>;
}

export function DayLabel({ value }: { value: string }) {
  return validISO(value) ? <>{pretty(value)}</> : <bdi>{value}</bdi>;
}

export { StackedSeries } from "../../components/stacked-series";
