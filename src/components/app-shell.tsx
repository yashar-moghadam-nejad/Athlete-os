"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Icon } from "./icon";

const items = [
  ["dashboard", "امروز"],
  ["activities", "تمرینات"],
  ["health", "سلامت و ریکاوری"],
  ["performance", "پیشرفت"],
  ["more", "بیشتر"],
] as const;

export function Brand() {
  return <span className="brand"><span className="brand-mark"><Icon name="brand"/></span>Athlete OS</span>;
}

export function AppShell({ children, accountLabel }: { children: ReactNode; accountLabel: string }) {
  const pathname = usePathname().replace(/^\/garmin\//, "/");
  const section = pathname.split("/")[1];
  const active = section === "recovery" ? "health" : ["fitness", "body"].includes(section) ? "performance"
    : ["settings", "races", "install"].includes(section) ? "more" : section;
  const links = items.map(([id, title]) => <Link key={id} href={"/" + id} className="nav-link" prefetch={false}
    aria-current={active === id ? "page" : undefined}><Icon name={id}/><span>{title}</span></Link>);

  return <div className="app-shell">
    <a className="skip-link" href="#main-content">رفتن به محتوای اصلی</a>
    <aside className="sidebar">
      <Link href="/dashboard" prefetch={false}><Brand/></Link>
      <nav className="side-nav" aria-label="منوی اصلی">{links}</nav>
      <Link href="/settings" className="account-link side-note" prefetch={false}>{accountLabel}</Link>
    </aside>
    <main id="main-content" className="workspace" tabIndex={-1}>
      <div className="workspace-top">
        <Link href="/dashboard" className="mobile-brand" prefetch={false}><Brand/></Link>
        <span className="muted workspace-label">فضای شخصی ورزشکار</span>
        <Link href="/settings" className="account-link" prefetch={false}>{accountLabel}</Link>
      </div>
      {children}
    </main>
    <nav className="mobile-nav" aria-label="منوی اصلی">{links}</nav>
  </div>;
}
