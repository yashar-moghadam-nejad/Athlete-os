"use client";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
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

function NavigationStatus() {
  const { pending } = useLinkStatus();
  return pending ? <span className="v3-route-status" role="status">در حال بارگیری…</span> : null;
}

export function AppShell({ children, accountLabel }: { children: ReactNode; accountLabel: string }) {
  useEffect(() => {
    const hide = (event: PageTransitionEvent) => {
      if (event.persisted) document.documentElement.classList.add("v3-history-pending");
    };
    const revalidate = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", revalidate);
    return () => {
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", revalidate);
    };
  }, []);
  const pathname = usePathname().replace(/^\/garmin\//, "/");
  const section = pathname.split("/")[1];
  const active = section === "recovery" ? "health" : ["fitness", "body"].includes(section) ? "performance"
    : ["settings", "races", "install"].includes(section) ? "more" : section;
  const links = items.map(([id, title]) => <Link key={id} href={"/" + id} className="nav-link" prefetch={false}
    aria-current={active === id ? "page" : undefined}><Icon name={id}/><span>{title}</span><NavigationStatus/></Link>);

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
