import { SyncStatus } from "./sync-status";
import { Panel } from "../../components/ui";
import { db } from "../../lib/db";
import { iso, number } from "../../lib/dates";
import { DayLabel, timeLabel } from "./display";
import { syncAction } from "./settings-action";
import { readGarminCoverage } from "./coverage-read";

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
    readGarminCoverage(athleteId).catch(() => null),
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
    <section><h3>پوشش اطلاعات ذخیره‌شده</h3>
      <p className="metric-note">اولین و آخرین تاریخ مشاهده و تعداد داده‌های موجود؛ به معنی پوشش پیوسته یا تکمیل تاریخچه نیست. تاریخ‌ها به تقویم شمسی نمایش داده می‌شوند.</p>
      {!coverage ? <p role="alert" className="feedback warning">محاسبه پوشش در این نوبت ممکن نبود. این وضعیت به معنی نبود داده نیست.</p> : <>
      <div className="garmin-table" tabIndex={0} role="region" aria-label="پوشش مجموعه‌ها"><table><thead><tr><th>مجموعه</th><th>اولین مشاهده</th><th>آخرین مشاهده</th><th>تعداد رکورد / فعالیت</th><th>آخرین دریافت موفق</th><th>وضعیت دریافت</th></tr></thead>
        <tbody>{[...Object.keys(labels), "fit_raw"].map(dataset => {
          const period = coverage.datasets.find(row => row.dataset === dataset);
          const source = dataset === "fit_raw" ? "fit" : dataset;
          const recent = coverage.jobs.find(row => row.dataset === source)?._max.lastSuccess;
          const related = jobs.filter(job => job.dataset === source);
          const status = related.find(job => job.lastError);
          const history = related.find(job => job.subject === "history");
          const title = dataset === "fit_raw" ? "فایل اصلی FIT (فعالیت یکتا)" : dataset === "fit" ? "FIT پردازش‌شده (فعالیت یکتا)" : labels[dataset];
          return <tr key={dataset}><th>{title}</th>
            <td>{dataset === "catalog" ? "غیرزمانی" : period?.first ? <DayLabel value={iso(period.first)}/> : "—"}</td>
            <td>{dataset === "catalog" ? "غیرزمانی" : period?.last ? <DayLabel value={iso(period.last)}/> : "—"}</td>
            <td>{number(period?.count ?? 0)}</td>
            <td>{recent ? timeLabel(recent) : "—"}</td>
            <td>{status?.lastError ? errors[status.lastError] ?? "نیاز به بررسی اجرا" :
              coverage.failures.some(job => job.dataset === source) ? "بخشی از دریافت نیاز به بررسی دارد" :
              coverage.active.some(job => job.dataset === source) ? "در حال اجرا" :
              !connection?.enabled ? "دریافت غیرفعال یا ثبت نشده" :
              history?.lastSuccess && !history.cursor ? "تاریخچه پردازش شده؛ کامل بودن نامشخص" :
              history?.cursor ? "تاریخچه در حال تکمیل" :
              recent ? "آخرین دریافت موفق ثبت شده" : "وضعیت دریافت نامشخص"}</td>
          </tr>;
        })}</tbody></table></div>
      <details><summary>پوشش شاخص‌ها به تفکیک اندازه‌گیری</summary>
        <p className="metric-note">فقط مشاهده معتبر هر شاخص شمارش می‌شود. صفر معتبر با داده ناموجود متفاوت است. دریافت موفق در سطح مجموعه لزوماً به معنی وجود همان شاخص نیست.</p>
        {[ "health", "heart", "sleep", "hrv", "fitness", "detail", "activity" ].map(dataset =>
          <details key={dataset}><summary>{labels[dataset] ?? dataset}</summary>
            <div className="garmin-table" tabIndex={0} role="region" aria-label={"پوشش " + labels[dataset]}><table><thead><tr><th>شاخص</th><th>اولین مشاهده</th><th>آخرین مشاهده</th><th>تعداد</th></tr></thead>
            <tbody>{coverage.metrics.filter(row => row.dataset === dataset).map(row =>
              <tr key={row.id}><th>{row.label}</th><td>{row.first ? <DayLabel value={iso(row.first)}/> : "—"}</td>
                <td>{row.last ? <DayLabel value={iso(row.last)}/> : "—"}</td>
                <td>{row.count ? number(row.count) + " " + row.unit : "بدون مشاهده معتبر"}</td></tr>)}</tbody></table></div>
          </details>)}
      </details></>}
    </section>
    {runs.length > 0 && <details><summary>آخرین اجراها</summary>
      <div className="garmin-table" tabIndex={0} role="region" aria-label="جدول داده‌ها"><table><thead><tr><th>زمان</th><th>مجموعه</th><th>افزوده</th><th>اصلاح شده</th><th>بدون تغییر</th><th>نتیجه</th></tr></thead>
        <tbody>{runs.map(run => <tr key={run.id}><td>{timeLabel(run.at)}</td><td>{labels[run.dataset] ?? run.dataset}</td>
          <td>{number(run.inserted)}</td><td>{number(run.updated)}</td><td>{number(run.unchanged)}</td>
          <td>{run.error ? errors[run.error] ?? "نیاز به بررسی اجرا" : "موفق"}</td></tr>)}</tbody></table></div>
    </details>}
    </details>
  </Panel></div>;
}
