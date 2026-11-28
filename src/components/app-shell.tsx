"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const items = [
  { href: "/dashboard", label: "داشبورد", icon: "◈" },
  { href: "/training", label: "برنامه تمرینی", icon: "▦" },
  { href: "/races", label: "مسابقات", icon: "⚑" },
  { href: "/settings", label: "تنظیمات", icon: "⚙" },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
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
      <p className="side-note">محیط آزمایشی · نسخه ۰.۱</p>
    </aside>
    <main id="main-content" className="workspace" tabIndex={-1}>
      <div className="workspace-top">
        <Link href="/dashboard" className="brand mobile-brand" aria-label="Athlete OS، داشبورد">ATHLETE<span>OS</span></Link>
        <span className="preview-tag">محیط آزمایشی</span>
        <Link href="/login" className="account-link">حساب کاربری</Link>
      </div>
      {children}
      <footer className="workspace-foot">نسخه طراحی · هنوز به حساب کاربری یا داده‌های واقعی متصل نیست</footer>
    </main>
    {navigation(true)}
  </div>;
}
