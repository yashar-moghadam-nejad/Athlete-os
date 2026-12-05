import Link from "next/link";
import { db } from "../../lib/db";
import { timeLabel } from "./display";
const staleAt = (date:Date) => Date.now()-+date>Number(process.env.GARMIN_SYNC_INTERVAL_MINUTES||60)*120000;
export async function SyncStatus({athleteId}:{athleteId:string}) {
  const [connection,jobs]=await Promise.all([db.garminConnection.findUnique({where:{athleteId}}),db.garminJob.findMany({where:{athleteId,subject:{in:["","history"]}}})]);
  const latest=jobs.flatMap(j=>j.lastSuccess?[j.lastSuccess]:[]).sort((a,b)=>+b-+a)[0];
  const history=jobs.filter(j=>j.subject==="history");
  const pending=history.some(j=>j.cursor!==null || !j.lastSuccess);
  const busy=jobs.some(j=>j.leaseUntil && j.leaseUntil>new Date());
  const waiting=connection?.retryAt && connection.retryAt>new Date();
  const stale=latest && staleAt(latest);
  const label=!connection?"اتصال ثبت نشده":!connection.enabled?"دریافت غیرفعال":waiting?"در انتظار مجوز دریافت مجدد":!connection.validatedAt?"در انتظار اعتبارسنجی":busy?"در حال دریافت داده":jobs.some(j=>j.lastError)?"بخشی از دریافت نیاز به بررسی دارد":stale?"داده‌ها ممکن است قدیمی باشند":latest?"آخرین دریافت موفق":"اتصال معتبر؛ در انتظار داده";
  return <aside className="notice" aria-label="وضعیت دریافت داده"><div className="toolbar"><span>{label}</span>{latest&&<small>{timeLabel(latest)}</small>}<Link href="/settings#garmin">مدیریت اتصال</Link></div>{pending&&<p className="metric-note">دریافت تاریخچه کامل نشده است؛ روندها و جمع تمرین ممکن است بخشی از سابقه را نشان دهند.</p>}</aside>;
}
