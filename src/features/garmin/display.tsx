import { number, pretty, validISO } from "../../lib/dates";
import { duration } from "./format";
import { categories, type Metric, type Value } from "./metrics";

export const dateLabel = (date: Date) => pretty(date.toISOString().slice(0, 10));
export const timeLabel = (date: Date) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  timeZone: "Asia/Tehran", dateStyle: "medium", timeStyle: "short",
}).format(date);

export function GarminNav() { return null; }

export function MetricCard({ metric, value, note }: { metric: Metric; value: Value; note?: string }) {
  const [title, english, description, unit] = metric;
  const formatted = typeof value === "number" && Number.isFinite(value) ? unit === "s" ? duration(value) : number(value) : typeof value === "string" ? Object.hasOwn(categories, value) ? categories[value] : value : null;
  return <article className="panel garmin-metric">
    <h3>{title}</h3><p className="garmin-value">{formatted === null ? <small>ثبت نشده</small> : <bdi>{formatted} <small>{unit === "s" ? "hh:mm:ss" : unit}</small></bdi>}</p>
    {note && <p className="metric-note">{note}</p>}
    <details className="metric-info"><summary aria-label={"درباره " + title}>درباره شاخص</summary><p>{description}</p><small dir="ltr">{english}</small></details>
  </article>;
}

export { Series, type Point } from "../../components/series";
import type { Point } from "../../components/series";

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

export function StackedSeries({ title, series }: { title: string; series: { metric: Metric; points: Point[] }[] }) {
  const count = series[0]?.points.length ?? 0;
  if (!count) return null;
  const colors = ["#f3a252", "#818cf8", "#84cc96", "#f472b6", "#7dd3fc", "#a3a3a3"];
  const datasets = series.map(({ metric, points }, index) => ({ metric, points, color: colors[index % colors.length] }));
  const counts = Array.from({ length: count }, (_, day) => datasets.reduce((total, { points }) => total + (points[day]?.y ?? 0), 0));
  const maximum = counts.reduce((max, value) => Math.max(max, value), 0);
  if (!datasets.some(({ points }) => points.some(p => p.y !== null))) return null;
  // Larger ranges keep exact day values in the table and let the chart scroll horizontally.
  const width = Math.max(560, count * 5), stride = width / count;
  return <section className="panel">
    <h3>{title}</h3>
    <ul className="garmin-legend">{datasets.map(({ metric, color }) =>
      <li key={metric[1]}><span style={{ background: color }}/>{metric[0]} <bdi>{metric[3]}</bdi></li>)}</ul>
    <div className="garmin-table"><svg className="garmin-stack-chart" style={{ minWidth: Math.min(width, 1200) }}
      viewBox={`0 0 ${width} 146`} role="img" aria-label={title}>
      {counts.map((_, day) => {
        let baseline = 138;
        return datasets.map(({ metric, points, color }) => {
          const point = points[day];
          if (point.y === null) return null;
          const height = 126 * point.y / (maximum || 1);
          baseline -= height;
          return <rect key={day + metric[1]} x={day * stride} width={Math.max(1, stride * .78)}
            y={baseline} height={Math.max(1, height)} fill={color}>
            <title>{point.label} · {metric[0]} · {point.y} {metric[3]}</title></rect>;
        });
      })}
    </svg></div>
    <details><summary>جدول روزها</summary><div className="garmin-table">
      <table><thead><tr><th>روز</th>{datasets.map(({ metric }) => <th key={metric[1]}>{metric[0]} <bdi>{metric[3]}</bdi></th>)}</tr></thead>
        <tbody>{datasets[0].points.map((point, index) => <tr key={point.x}><td>{point.label}</td>
          {datasets.map(({ metric, points }) =>
            <td key={metric[1]}>{points[index].y === null ? "—" : number(points[index].y!)}</td>)}
        </tr>)}</tbody></table>
    </div></details>
  </section>;
}
