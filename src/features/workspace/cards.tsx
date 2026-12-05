import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "../../components/icon";
import { number } from "../../lib/dates";

export function SectionHeading({ title, href, label = "جزئیات" }: { title: string; href?: string; label?: string }) {
  return <div className="section-header v3-section-heading"><h2>{title}</h2>
    {href && <Link href={href} prefetch={false}>{label} <span aria-hidden="true">‹</span></Link>}
  </div>;
}

export function SummaryCard({ title, icon, value, unit, href, note }: {
  title: string; icon: string; value: number | string | null; unit?: string; href: string; note?: ReactNode;
}) {
  return <Link href={href} prefetch={false} className="panel v3-metric">
    <span className="v3-metric-label"><Icon name={icon}/>{title}</span>
    <strong className="v3-value"><bdi>{typeof value === "number" ? number(value) : value ?? "—"}</bdi>
      {value !== null && unit && <small><bdi>{unit}</bdi></small>}
    </strong>
    <small>{note ?? (value === null ? "داده‌ای ثبت نشده است" : undefined)}</small>
  </Link>;
}
