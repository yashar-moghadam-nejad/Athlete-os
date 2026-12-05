"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Icon } from "./icon";
import { Modal } from "./dialog";
const items = [
  ["dashboard", "داشبورد"], ["activities", "فعالیت‌ها"], ["performance", "عملکرد ورزشی"],
  ["recovery", "ریکاوری"], ["health", "سلامت"], ["body", "آنالیز بدنی"], ["races", "مسابقات"], ["settings", "تنظیمات"],
];
export function AppShell({ children, accountLabel, permissions = {} }: { children: ReactNode; accountLabel: string; permissions?: Record<string,boolean> }) {
  const pathname = usePathname();
  const active = pathname.replace("/garmin/fitness", "/performance").replace("/garmin/", "/");
  const [more, setMore] = useState(false);
  const selected = (id: string) => active === "/" + id || active.startsWith("/" + id + "/");
  const link = ([id, title]: string[]) => permissions[id] === false ? <span key={id} className="nav-link" aria-disabled="true" title="ورزشکار هنوز این بخش را به اشتراک نگذاشته است"><Icon name={id}/><span>{title}</span></span> : <Link key={id} href={"/" + id} className="nav-link" aria-current={selected(id) ? "page" : undefined} onClick={() => setMore(false)}><Icon name={id}/><span>{title}</span></Link>;
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">رفتن به محتوای اصلی</a>
    <aside className="sidebar"><Link href="/dashboard" className="brand">ATHLETE<span>OS</span></Link><p className="muted brand-sub">مسیر پیشرفت شما</p>
      <nav className="side-nav" aria-label="منوی اصلی">{items.map(link)}</nav>
      <Link href="/settings" className="account-link side-note">حساب {accountLabel}</Link>
    </aside>
    <main id="main-content" className="workspace" tabIndex={-1}>
      <div className="workspace-top"><Link href="/dashboard" className="brand mobile-brand">ATHLETE<span>OS</span></Link><span className="muted">تمرین · ریکاوری · پیشرفت</span><Link href="/settings" className="account-link">{accountLabel}</Link></div>
      {children}<footer className="workspace-foot">Athlete OS</footer>
    </main>
    <nav className="mobile-nav" aria-label="منوی موبایل">{items.slice(0, 4).map(([id,title])=>link([id,id==="performance"?"عملکرد":title]))}<button type="button" className="nav-link" aria-label="بیشتر" aria-haspopup="dialog" aria-expanded={more} aria-current={items.slice(4).some(([id]) => selected(id)) ? "page" : undefined} onClick={() => setMore(true)}><Icon name="more"/><span>بیشتر</span></button></nav>
    <Modal open={more} title="بیشتر" onClose={() => setMore(false)}><nav aria-label="سایر بخش‌ها">{items.slice(4).map(link)}</nav></Modal>
  </div>;
}
