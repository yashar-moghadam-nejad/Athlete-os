"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { garminPages } from "../features/garmin/navigation";

const items = [
  { href: "/dashboard", label: "داشبورد", icon: "◈" },
  { href: "/races", label: "مسابقات", icon: "⚑" },
  { href: "/body", label: "آنالیز بدنی", icon: "◎" },
  { href: "/settings", label: "تنظیمات", icon: "⚙" },
] as const;

export function AppShell({ children, accountLabel, garmin }: { children: ReactNode; accountLabel: string; garmin: boolean }) {
  const pathname = usePathname();
  const active = pathname === "/" ? "/dashboard" : pathname;
  function navigation(mobile: boolean) {
    return <nav className={mobile ? "mobile-nav" + (garmin ? " mobile-nav-garmin" : "") : "side-nav"} aria-label={mobile ? "منوی موبایل" : "منوی اصلی"}>
      {items.map(item => <Link key={item.href} href={item.href} aria-current={active === item.href ? "page" : undefined} className="nav-link">
        <span className="nav-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span>
      </Link>)}
      {garmin && (mobile ? <Link className="nav-link" href="/garmin/health" aria-current={active.startsWith("/garmin/") ? "page" : undefined}>
        <span className="nav-icon" aria-hidden="true">⌁</span><span>گارمین</span>
      </Link> : <details className="garmin-sidebar" open={active.startsWith("/garmin/") || undefined}>
        <summary className="nav-link">گارمین</summary>
        {garminPages.map(([id, title]) => <Link className="nav-link" key={id} href={"/garmin/" + id}
          aria-current={active.startsWith("/garmin/" + id) ? "page" : undefined}>{title}</Link>)}
      </details>)}
    </nav>;
  }
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">رفتن به محتوای اصلی</a>
    <aside className="sidebar">
      <Link href="/dashboard" className="brand" aria-label="Athlete OS، داشبورد">ATHLETE<span>OS</span></Link>
      <p className="muted brand-sub">سیستم مدیریت ورزشکار</p>
      {navigation(false)}
      <p className="side-note">محیط آزمایشی · نسخه MVP</p>
    </aside>
    <main id="main-content" className="workspace" tabIndex={-1}>
      <div className="workspace-top">
        <Link href="/dashboard" className="brand mobile-brand" aria-label="Athlete OS، داشبورد">ATHLETE<span>OS</span></Link>
        <span className="preview-tag">محیط آزمایشی</span>
        <Link href="/settings" className="account-link">{accountLabel}</Link>
      </div>
      {children}
      <footer className="workspace-foot">Athlete OS · محیط آزمایشی</footer>
    </main>
    {navigation(true)}
  </div>;
}
