import { SyncStatus } from "./sync-status";
import { Panel } from "../../components/ui";
import { db } from "../../lib/db";
import { iso, number } from "../../lib/dates";
import { DayLabel, timeLabel } from "./display";
import { syncAction } from "./settings-action";

const labels: Record<string, string> = {
  health: "سلامت روزانه", heart: "روند ضربان", sleep: "خواب", hrv: "HRV", fitness: "آمادگی جسمانی",
  activity: "فهرست فعالیت‌ها", catalog: "انواع ورزش", detail: "جزئیات فعالیت", fit: "فایل اصلی فعالیت",
};
const errors: Record<string, string> = {
  key_rejected: "کلید رد شده یا منقضی است؛ کلید را در محیط اجرا بررسی کنید.",
  forbidden: "گارمین اجازه دسترسی به این داده را نداده است.",
  unauthorized: "اعتبار دسترسی گارمین را بررسی کنید.",
  account_mismatch: "شناسه حساب گارمین با اتصال ثبت‌شده هم‌خوانی ندارد.",
  quota: "سقف درخواست گارمین؛ اجرای بعدی پس از مهلت مجاز.",
  upstream: "خطای موقت گارمین", network: "خطای شبکه یا پایان مهلت درخواست",
  fit_decode: "فایل اصلی ذخیره شد؛ رمزگشایی کامل نشد.", no_fit: "فایل FIT در پاسخ موجود نبود.",
  invalid_shape: "ساختار پاسخ نیاز به بررسی دارد؛ پاسخ اصلی بایگانی شد.",
  invalid_json: "پاسخ JSON نامعتبر بود.",
  database_failure: "ثبت داده در پایگاه داده انجام نشد؛ تاریخ دریافت حفظ شد.",
  response_size: "پاسخ گارمین از سقف دریافت گذشت؛ موقعیت دریافت حفظ شد.",
  json_budget: "پردازش پاسخ گارمین از سقف مجاز گذشت؛ پاسخ اصلی بایگانی شد.",
  batch_budget: "تعداد رکوردها از سقف یک نوبت گذشت؛ موقعیت دریافت حفظ شد.",
  sample_budget: "تعداد نمونه‌ها از سقف یک نوبت گذشت؛ موقعیت دریافت حفظ شد.",
  fit_archive_size: "حجم بازشدهٔ فایل از سقف مجاز گذشت؛ بایگانی اصلی حفظ شد.",
  fit_decode_budget: "تعداد پیام‌های FIT از سقف مجاز گذشت؛ فایل اصلی حفظ شد.",
  fit_archive: "ساختار فایل فشرده نیاز به بررسی دارد.",
  pagination_stalled: "گارمین صفحه تکراری برگرداند؛ تاریخچه در همین نقطه متوقف شد.",
};
const feedback: Record<string, string> = {
  queued: "درخواست در صف ثبت شد.", disabled: "همگام‌سازی متوقف شد.", enabled: "همگام‌سازی فعال شد.",
  unavailable: "همگام‌سازی غیرفعال است.", invalid: "درخواست نامعتبر است.",
};

export async function GarminSettings({ athleteId, result }: { athleteId: string; result?: string }) {
  const [connection, jobs, runs, coverage] = await Promise.all([
    db.garminConnection.findUnique({ where: { athleteId }, select: { enabled: true, validatedAt: true, lastError: true } }),
    db.garminJob.findMany({ where: { athleteId, subject: { in: ["", "history"] } }, orderBy: [{ dataset: "asc" }, { subject: "asc" }] }),
    db.garminRun.findMany({ where: { athleteId }, orderBy: { at: "desc" }, take: 20 }),
    db.garminRecord.groupBy({ by: ["dataset"], where: { athleteId, date: { not: null } },
      _min: { date: true }, _max: { date: true } }),
  ]);
  const interval = process.env.GARMIN_SYNC_INTERVAL_MINUTES || "60";
  const configured = process.env.GARMIN_SYNC_CONFIGURED === "true";
  return <div id="garmin"><Panel title="اتصال Garmin Connect"><SyncStatus athleteId={athleteId}/>
    {result && feedback[result] && <p role="status">{feedback[result]}</p>}
    <p>{!connection ? "اتصال اعتبارسنجی نشده است." : !connection.enabled ? "همگام‌سازی غیرفعال است." :
      connection.validatedAt ? "آخرین اعتبارسنجی موفق " + timeLabel(connection.validatedAt) : "اتصال در انتظار اعتبارسنجی است."}</p>
    {connection?.lastError && <p role="status">{errors[connection.lastError] ?? "اعتبارسنجی نیاز به بررسی دارد."}</p>}
    <details><summary>اطلاعات فنی اتصال</summary><p className="muted">{configured ? "پیکربندی اجرا اعلام شده است." : "پیکربندی سرویس اجرا در این محیط اعلام نشده است."}
      {" · "}فاصله هدف دریافت خودکار <bdi>{interval} min</bdi></p>
    <p className="muted">مدیر سامانه کلید شخصی گارمین را در تنظیمات محرمانه اجرای زمان‌بندی‌شده ثبت یا تعویض می‌کند.</p></details>
    <details open={Boolean(result) || undefined}><summary>مدیریت دریافت و پوشش مجموعه‌ها</summary>
    <form className="garmin-tabs" action={syncAction}>
      <button className="button" name="operation" value={connection?.enabled === false ? "enable" : "disable"}>
        {connection?.enabled === false ? "فعال‌کردن دریافت" : "توقف دریافت"}
      </button>
      <button className="button" name="operation" value="sync" disabled={!connection?.enabled}>همگام‌سازی</button>
      <button className="button" name="operation" value="retry" disabled={!connection?.enabled}>تلاش مجدد</button>
      <button className="button" name="operation" value="history" disabled={!connection?.enabled}>ادامه دریافت تاریخچه</button>
    </form>
    {jobs.length > 0 && <section><h3>پوشش و وضعیت مجموعه‌ها</h3><p className="metric-note">بازه زیر اولین و آخرین رکورد موجود است، نه تضمین پوشش پیوسته یا درصد تکمیل. نبود داده منبع با خطای دریافت تفاوت دارد.</p>
      <div className="garmin-table" tabIndex={0} role="region" aria-label="جدول داده‌ها"><table><thead><tr><th>مجموعه</th><th>آخرین دریافت</th><th>بازه رکوردهای موجود</th><th>وضعیت</th></tr></thead>
        <tbody>{jobs.map(job => {
          const period = coverage.find(row => row.dataset === job.dataset);
          return <tr key={job.dataset + job.subject}><th>{labels[job.dataset] ?? job.dataset}{job.subject ? " · تاریخچه" : ""}</th>
            <td>{job.lastSuccess ? timeLabel(job.lastSuccess) : "—"}</td>
            <td>{period?._min.date && period._max.date ? <><DayLabel value={iso(period._min.date)}/> تا <DayLabel value={iso(period._max.date)}/></> : "—"}</td>
            <td>{job.lastError ? errors[job.lastError] ?? "نیاز به بررسی اجرا" :
              job.leaseUntil && job.leaseUntil > new Date() ? "در حال اجرا" : job.subject === "history" && !job.cursor && job.lastSuccess ? "دوره پردازش شده؛ وجود داده تضمین نمی‌شود" : job.dueAt.getUTCFullYear() === 9999 ? "در انتظار درخواست" : "زمان‌بندی شده"}</td>
          </tr>;
        })}</tbody></table></div>
    </section>}
    {runs.length > 0 && <details><summary>آخرین اجراها</summary>
      <div className="garmin-table" tabIndex={0} role="region" aria-label="جدول داده‌ها"><table><thead><tr><th>زمان</th><th>مجموعه</th><th>افزوده</th><th>اصلاح شده</th><th>بدون تغییر</th><th>نتیجه</th></tr></thead>
        <tbody>{runs.map(run => <tr key={run.id}><td>{timeLabel(run.at)}</td><td>{labels[run.dataset] ?? run.dataset}</td>
          <td>{number(run.inserted)}</td><td>{number(run.updated)}</td><td>{number(run.unchanged)}</td>
          <td>{run.error ? errors[run.error] ?? "نیاز به بررسی اجرا" : "موفق"}</td></tr>)}</tbody></table></div>
    </details>}
    </details>
  </Panel></div>;
}
