import Link from "next/link";
import { compareMetric } from "../body/analytics";
import { metric, type Values } from "../body/fields";
import { number, pretty } from "../../lib/dates";

type Measurement = Parameters<typeof compareMetric>[0];

export function BodySummary({ rows, detail = false }: { rows: Measurement[]; detail?: boolean }) {
  const [current, previous] = rows;
  const content = <>
    {current ? <><small>{pretty(current.testDate)} · {current.device}</small>
      <div className="v3-body-values">{[["weight", "وزن", "kg"], ["pbf", "چربی بدن", "%"], ["smm", "عضله اسکلتی", "kg"]].map(([key, label, unit]) => {
        const value = metric(current.values as Values, key);
        const change = previous && compareMetric(previous, current, key);
        return <div key={key}><small>{label}</small><strong><bdi>{value === null ? "—" : number(value) + " " + unit}</bdi></strong>
          {change && (change.comparable ? change.delta !== null &&
            <small>تغییر از {pretty(previous.testDate)} <bdi>{number(change.delta)} {unit}</bdi></small>
            : <small>اندازه‌گیری با دستگاه متفاوت</small>)}
        </div>;
      })}</div></> : "اندازه‌گیری بدنی ثبت نشده است."}
  </>;
  return detail ? <section className="panel v3-body-card"><h2>آخرین اندازه‌گیری</h2>{content}</section>
    : <Link className="panel v3-body-card" href="/body" prefetch={false}>{content}</Link>;
}
