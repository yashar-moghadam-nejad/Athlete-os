import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

export function PageHeading({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <header className="page-heading"><div><h1>{title}</h1><p className="muted">{description}</p></div>{action}</header>;
}
export function Panel({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}>{title && <h2>{title}</h2>}{children}</section>;
}
export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="empty-state"><span className="empty-symbol" aria-hidden="true">◇</span><h3>{title}</h3><p className="muted">{description}</p>{action}</div>;
}
export function ActionLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="button" href={href}>{children}</Link>;
}
export function Button({ className = "", ...props }: ComponentPropsWithoutRef<"button">) {
  return <button type="button" {...props} className={`button ${className}`}/>;
}
export function TextField({ label, id, error, ...props }: ComponentPropsWithoutRef<"input"> & { label: string; id: string; error?: string }) {
  return <div className="field"><label htmlFor={id}>{label}</label><input {...props} id={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : props["aria-describedby"]}/>{error && <p id={`${id}-error`} className="field-error">{error}</p>}</div>;
}

export function LoadingSkeleton(){return <section role="status" aria-label="در حال بارگیری"><p>در حال بارگیری…</p><div className="loading-grid">{[1,2,3,4].map(n=><div key={n} className="skeleton"/>)}</div></section>;}
