"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const items = [
  { href: "/dashboard", label: "داشبورد", icon: "◈" },
  { href: "/training", label: "برنامه تمرینی", icon: "▦" },
  { href: "/races", label: "مسابقات", icon: "⚑" },
  { href: "/body", label: "آنالیز بدنی", icon: "◎" },
  { href: "/settings", label: "تنظیمات", icon: "⚙" },
] as const;

export function AppShell({ children, accountLabel }: { children: ReactNode; accountLabel: string }) {
  const pathname = usePathname();
  const active = pathname === "/" ? "/dashboard" : pathname;
  function navigation(mobile: boolean) {
    return <nav className={mobile ? "mobile-nav" : "side-nav"} aria-label={mobile ? "منوی موبایل" : "منوی اصلی"}>
      {items.map(item => <Link key={item.href} href={item.href} aria-current={active === item.href ? "page" : undefined} className="nav-link">
        <span className="nav-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span>
      </Link>)}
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
