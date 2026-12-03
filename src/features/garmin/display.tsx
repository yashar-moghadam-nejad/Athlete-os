import Link from "next/link";
import { number, pretty, validISO } from "../../lib/dates";
import { garminPages } from "./navigation";
import { categories, type Metric, type Value } from "./metrics";

export const dateLabel = (date: Date) => pretty(date.toISOString().slice(0, 10));
export const timeLabel = (date: Date) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  timeZone: "Asia/Tehran", dateStyle: "medium", timeStyle: "short",
}).format(date);

export function GarminNav() {
  return <nav className="garmin-tabs" aria-label="صفحه‌های گارمین">{garminPages.map(([key, title]) =>
    <Link className="button" key={key} href={"/garmin/" + key}>{title}</Link>)}</nav>;
}

export function MetricCard({ metric, value, note }: { metric: Metric; value: Value; note?: string }) {
  const [title, english, description, unit] = metric;
  const formatted = typeof value === "number" ? number(value) : typeof value === "string" ? Object.hasOwn(categories, value) ? categories[value] : value : null;
  return <article className="panel garmin-metric">
    <h3>{title}</h3><small className="muted" dir="ltr">{english}</small>
    <p className="garmin-value">{formatted === null ? "داده‌ای ثبت نشده" : <bdi>{formatted} {unit}</bdi>}</p>
    <p className="muted">{description}</p>
    {note && <p className="muted">{note}</p>}
  </article>;
}

export type Point = { x: number; label: string; y: number | null };
type Overlay = { weekly: Point[]; lower: Point[]; upper: Point[] };
export function Series({ metric, points, bars = false, overlay }: { metric: Metric; points: Point[]; bars?: boolean; overlay?: Overlay }) {
  const present = [...points, ...(overlay ? [...overlay.weekly, ...overlay.lower, ...overlay.upper] : [])]
    .filter((p): p is Point & { y: number } => p.y !== null);
  if (!present.length || !points.length) return null;
  const min = bars ? 0 : present.reduce((n, p) => Math.min(n, p.y), Infinity);
  const max = present.reduce((n, p) => Math.max(n, p.y), -Infinity);
  const start = points[0].x, end = points.at(-1)!.x;
  const x = (p: Point) => 12 + 576 * (p.x - start) / (end - start || 1);
  const y = (v: number) => 138 - 126 * (v - min) / (max - min || 1);
  // Retain extrema per display bucket, preserving explicit missing samples.
  const dense = points.length > 300;
  const buckets = new Map<number, { low: Point; high: Point; gap?: Point }>();
  const samples = dense ? (() => {
    for (const p of points) {
      const bucket = Math.floor(x(p) / 4);
      const old = buckets.get(bucket);
      if (!old) buckets.set(bucket, { low: p, high: p, gap: p.y === null ? p : undefined });
      else if (p.y === null) old.gap ??= p;
      else {
        if (old.low.y === null || p.y < old.low.y) old.low = p;
        if (old.high.y === null || p.y > old.high.y) old.high = p;
      }
    }
    return [...buckets.values()].flatMap(({ low, high, gap }) => [...new Set([low, high, ...(gap ? [gap] : [])])])
      .sort((a, b) => a.x - b.x);
  })() : points;
  const line = (values: Point[]) => values.map((p, index) => p.y === null ? "" :
    (index && values[index - 1].y !== null ? "L" : "M") + x(p) + " " + y(p.y)).join(" ");
  const overlayByTime = new Map(overlay?.weekly.map((point, index) =>
    [point.x, [point.y, overlay.lower[index].y, overlay.upper[index].y]]));
  const baseline = overlay?.lower.flatMap((low, index) => {
    const next = overlay.lower[index + 1], high = overlay.upper[index], nextHigh = overlay.upper[index + 1];
    if (!next || low.y === null || next.y === null || high.y === null || nextHigh.y === null ||
        low.y > high.y || next.y > nextHigh.y) return [];
    return [<polygon key={low.x} fill="#7fae9755" points={
      [[x(low), y(low.y)], [x(next), y(next.y)], [x(nextHigh), y(nextHigh.y)], [x(high), y(high.y)]].map(p => p.join(",")).join(" ")
    }/>];
  });
  return <section className="panel garmin-series">
    <h3>{metric[0]}</h3><p className="muted">{metric[2]} <bdi>{metric[3]}</bdi></p>
    <svg viewBox="0 0 600 150" role="img" aria-label={metric[0]}>
      <path d="M12 138H588" stroke="var(--line)" />
      {baseline}
      {overlay && <path d={line(overlay.weekly)} fill="none" stroke="#7dd3fc" strokeDasharray="4 3" strokeWidth="2"/>}
      {!bars && <path d={line(samples)} fill="none" stroke="currentColor" strokeWidth="2" />}
      {samples.map((p, index) => p.y !== null && (bars
        ? <rect key={index} x={x(p) - 2} y={y(p.y)} width="4" height={Math.max(1, 138 - y(p.y))}><title>{p.label} · {p.y} {metric[3]}</title></rect>
        : <circle key={index} cx={x(p)} cy={y(p.y)} r={dense ? 1 : 2.5}><title>{p.label} · {p.y} {metric[3]}</title></circle>))}
    </svg>
    {overlay && <p className="muted">خط پیوسته · مقدار شبانه | خط نقطه‌چین · میانگین هفت‌روزه گارمین | نوار · محدوده پایه ثبت‌شده</p>}
    <details><summary>جدول داده‌ها</summary>
      <div className="garmin-table"><table><thead><tr><th>زمان</th><th>{metric[0]} <bdi>{metric[3]}</bdi></th>
          {overlay && <><th>میانگین هفت‌روزه</th><th>حد پایین</th><th>حد بالا</th></>}
        </tr></thead>
        <tbody>{samples.map((p, index) => <tr key={index}><td>{p.label}</td><td>{p.y === null ? "—" : number(p.y)}</td>
          {overlayByTime.get(p.x)?.map((value, series) => <td key={series}>{value === null ? "—" : number(value)}</td>)}
        </tr>)}</tbody>
      </table></div>
    </details>
  </section>;
}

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
