import Link from "next/link";
import { Icon } from "../../../components/icon";
import { PageHeading } from "../../../components/ui";
import { Submit } from "../../../components/mvp-forms";
import { analyticsAccess } from "../../../features/garmin/access";
import { logout } from "../../logout/actions";

export default async function MorePage() {
  const access = await analyticsAccess();
  const links = [
    ...(access?.races ? [["/races", "races", "مسابقات", "اهداف و شمارش معکوس"]] : []),
    ["/settings", "settings", "حساب کاربری و تنظیمات", "حساب و رمز عبور"],
    ...(access?.owner ? [["/settings#garmin", "activities", "همگام‌سازی گارمین", "وضعیت اتصال و دریافت داده"]] : []),
    ["/install", "more", "نصب برنامه", "افزودن به صفحه اصلی"],
  ];
  return <><PageHeading title="بیشتر" description="اهداف و تنظیمات"/>
    <div className="v3-stack">{links.map(([href, icon, title, description]) =>
      <Link key={href} href={href} className="panel v3-link-card" prefetch={false}>
        <span className="garmin-sport"><Icon name={icon}/></span>
        <span className="v3-grow"><strong>{title}</strong><br/><small>{description}</small></span><span aria-hidden="true">‹</span>
      </Link>)}
      <form action={logout}><Submit className="panel v3-link-card v3-full"><span className="garmin-sport"><Icon name="settings"/></span><strong>خروج از حساب</strong></Submit></form>
    </div>
  </>;
}
