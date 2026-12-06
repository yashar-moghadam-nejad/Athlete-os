# Athlete OS — Technical Design v1.0

> Historical design: see [2026-12-02 scope override](SCOPE-20261202.md). TrainingSession, WorkoutPlan and their routes are retired. Older migration files remain immutable.

وضعیت: پیشنهادی برای تأیید مالک محصول | مبنا: AthleteOS-BRD-v1.0-Final.md و AthleteOS-Prototype.html

## ۱. دامنه و معماری

MVP شامل حساب‌های مستقل ورزشکار و مربی، داشبورد، تقویم تمرین، مسابقات و تنظیمات حساب/دسترسی است. آنالیز بدنی به‌عنوان افزونه با مدل BodyAnalysis در docs/product/BODY-ANALYSIS.md تعریف شده است. Garmin، تغذیه، ثبت عملکرد واقعی و اعلان‌ها خارج از محدوده‌اند.

یک Modular Monolith با Next.js App Router و TypeScript؛ رابط Tailwind CSS و shadcn/ui، فونت Vazirmatn، فارسی و RTL. لایه خدمات سمت سرور برای قواعد کسب‌وکار و کنترل دسترسی، Prisma برای دسترسی به PostgreSQL، Auth.js برای احراز هویت (نسخه‌ها و سازگاری در راه‌اندازی آزمایش و قفل شوند). اعتبارسنجی ورودی سمت سرور با Zod. Docker برای استقرار روی Darkube. GitHub خصوصی. نه Redis، نه Object Storage، نه سرویس جداگانه و نه API عمومی. نمایش اطلاعات تازه هنگام ورود به صفحه، پس از عملیات و بازخوانی؛ بدون الزام ارتباط بلادرنگ.

```mermaid
flowchart TD
  A[ورزشکار] -->|HTTPS| W[Next.js Web App]
  C[مربی] -->|HTTPS| W
  W --> S[Auth and server services]
  S --> P[Prisma]
  P --> D[(PostgreSQL)]
```

## ۲. مدل اطلاعاتی پیشنهادی

```mermaid
erDiagram
  USER ||--o| ATHLETE_PROFILE : owns
  ATHLETE_PROFILE ||--o{ COACH_ASSIGNMENT : permits
  USER ||--o{ COACH_ASSIGNMENT : coach
  ATHLETE_PROFILE ||--o{ TRAINING_SESSION : schedules
  ATHLETE_PROFILE ||--o{ RACE : tracks
  USER ||--o{ TRAINING_SESSION : creates
  USER ||--o{ RACE : creates
```

تمام شناسه‌ها UUID و کلیدهای خارجی معتبر. زمان‌های سیستمی `timestamptz` با UTC؛ تاریخ‌های تمرین و مسابقه `date` بدون ساعت. نقش و دسته‌های ثابت با enum، نه جدول تنظیمات اضافی. هیچ داده تولیدی نمونه در محیط واقعی ثبت نمی‌شود.

| موجودیت | فیلدهای اصلی و محدودیت‌ها |
|---|---|
| users | id, email (unique، نرمال‌شده), display_name, password_hash, role (ATHLETE/COACH), is_active, session_version, created_at, updated_at |
| athlete_profiles | id, user_id (unique FK), created_at, updated_at |
| coach_assignments | id, athlete_id, coach_user_id, granted_at, revoked_at (nullable); حداکثر یک مربی فعال برای ورزشکار؛ role مربی اعتبارسنجی شود |
| training_sessions | id, athlete_id, training_date, slot (AM/PM), sport, title (legacy storage only; server generated for new sessions), training_type?, target_duration_min?, target_distance_m?, target_intensity?, notes?, created_by, updated_by, created_at, updated_at, version |
| races | id, athlete_id, name, race_type, race_date, location?, distance_m?, distance_notes?, target_finish_seconds?, registration_status, race_status, official_url?, notes?, actual_finish_seconds?, is_primary, created_by, updated_by, created_at, updated_at, version |

`?` یعنی nullable؛ مقدار غایب با صفر جایگزین نشود. ایندکس تمرین روی `(athlete_id, training_date, slot)` و مسابقه روی `(athlete_id, race_date)`. ایندکس یکتای جزئی برای مربی فعال و برای مسابقه دارای `is_primary=true` به ازای ورزشکار (در صورت نیاز از migration SQL تکمیلی استفاده شود). هیچ محدودیت یکتایی برای تاریخ و نوبت تمرین وجود ندارد. ترتیب جلسات در هر نوبت به‌صورت پایدار بر اساس زمان ایجاد و شناسه؛ مرتب‌سازی دستی در MVP الزامی نیست. حذف رکورد با تأیید؛ حذف فیزیکی تمرین و مسابقه در MVP، بدون سطل بازیافت؛ حذف کاربران از UI نداریم.

انواع ورزش: RUNNING, CYCLING, SWIMMING, STRENGTH, MOBILITY, RECOVERY, OTHER, REST. نوع مسابقه: RUNNING, TRIATHLON, CYCLING, SWIMMING, OTHER. وضعیت ثبت‌نام: NOT_REGISTERED, REGISTERED, CLOSED. وضعیت مسابقه: PLANNED, COMPLETED, CANCELLED, DNS, DNF. وضعیت «نیازمند ثبت نتیجه» محاسباتی است، نه وضعیت ذخیره‌شده. زمان واقعی پایان فقط برای COMPLETED؛ در صورت تغییر وضعیت به غیر از تکمیل، پاک کردن مقدار با اطلاع کاربر. مقادیر مسافت و زمان مثبت برای تمرین/مسابقه واقعی؛ برای استراحت مدت یا مسافت الزامی نیست و در UI پنهان می‌شود. شدت به شکل متن کوتاه، شامل RPE/زون/توضیح. مسافت در متر و مدت مسابقه در ثانیه نگهداری و به واحد مناسب نمایش داده شود؛ مسافت جزئی تریاتلون در توضیحات.

## ۳. تقویم و قواعد کسب‌وکار

- تمام محاسبات تاریخ مرجع سمت سرور با `Asia/Tehran`. هفته شنبه تا جمعه. تاریخ تهران را از ساعت معتبر سرور استخراج کنیم؛ تاریخ شمسی فقط در ورودی/نمایش، ذخیره‌سازی تاریخ میلادی ISO `YYYY-MM-DD`. برای تبدیل تقویم یک روش آزموده انتخاب شود و نسخه آن قفل گردد. تاریخ نامعتبر و تبدیل غیرقابل برگشت رد شود. تاریخ مسابقه date-only است حتی اگر در کشور دیگری باشد. اختلاف روزها از تاریخ‌های تقویمی محاسبه شود نه تقسیم اختلاف timestamp بر ۲۴ ساعت در ساعت محلی.
- هفته‌های گذشته فقط خواندنی: ابتدای هفته جاری تهران مرز کنترل است؛ عملیات درج، ویرایش، حذف یا انتقال به/از هفته گذشته و کپی به آن رد شود. روزهای گذشته در هفته جاری مطابق BRD قابل ویرایش هستند. کپی از هفته گذشته مجاز است.
- کپی جلسه، رکورد مستقل با شناسه تازه می‌سازد. کپی هفته از شنبه مبدأ به شنبه مقصد، فاصله هر روز و نوبت را حفظ می‌کند. مقصد باید غیرگذشته، متفاوت و کاملاً خالی باشد؛ حتی رکورد استراحت مانع است. عملیات همه یا هیچ در تراکنش. مبدأ خالی پیام مناسب و بدون تغییر. عدم امکان کپی در صورت هرگونه تضاد؛ هیچ جایگزینی.
- مسابقه برنامه‌ریزی‌شده با تاریخ امروز یا آینده فعال است؛ امروز با «امروز» نمایش داده شود. روزشمار منفی ممنوع. مسابقه گذشته برنامه‌ریزی‌شده نیازمند ثبت نتیجه است و از فهرست پیش رو حذف می‌شود. هدف اصلی فقط از فعال‌ها؛ انتخاب هدف جدید هدف قبلی را در یک تراکنش غیرفعال می‌کند. تغییر تاریخ/وضعیت هدف به نامعتبر، پرچم را پاک کند؛ اگر صرفاً گذشت زمان موجب عدم اعتبار شود، در خواندن نادیده گرفته شود و در عملیات بعدی هدف پاک شود. اگر هدف معتبر وجود ندارد، نزدیک‌ترین مسابقه فعال بدون برچسب هدف اصلی نمایش داده شود.
- اعتبارسنجی تاریخ، طول متن، مقادیر عددی، enumها، لینک رسمی HTTP/HTTPS و محدودیت‌ها سمت سرور. قواعد مطابق BRD حتی با درخواست مستقیم API اجباری‌اند.
- هم‌زمانی: همه تغییرات داده مشترک (تمرین، مسابقه، اعطا/لغو دسترسی) در تراکنش با قفل سطر athlete_profiles انجام شوند؛ وضعیت دسترسی و قواعد زمان پس از گرفتن قفل بررسی شوند. تمام ویرایش‌ها/حذف‌ها version مورد انتظار را بررسی کنند؛ تضاد پاسخ 409 و درخواست بارگذاری مجدد. ایجاد دو تمرین در یک نوبت مجاز است. قفل سطر مانع رقابت ثبت تمرین و کپی هفته و انتخاب هم‌زمان هدف می‌شود. جزئیات این الگو با تست تراکنش واقعی PostgreSQL اثبات شود.

## ۴. احراز هویت و دسترسی

دو حساب مستقل، بدون ثبت‌نام عمومی. حساب ورزشکار و مربی با دستور مدیریتی امن خارج از UI اولیه ایجاد شوند (بدون رمز ثابت در کد و لاگ). Auth.js Credentials با نشست JWT و اعتبارسنجی رمز سمت سرور؛ هش رمز Argon2id، رمز موقت تصادفی و تغییر اجباری اولیه؛ سازگاری بسته‌ها در فاز setup. تغییر رمز از تنظیمات با تأیید رمز جاری، بازیابی در MVP توسط مالک/اپراتور از طریق دستور امن (بدون ارسال ایمیل). نشست با کوکی HttpOnly, Secure در production, SameSite مناسب و انقضای محدود؛ کنترل CSRF مطابق کتابخانه. در هر عملیات محافظت‌شده فعال بودن کاربر، session_version و مجوز جاری از دیتابیس بررسی شوند؛ تغییر رمز/غیرفعال کردن حساب نشست قبلی را با افزایش session_version بی‌اعتبار کند. لغو دسترسی مربی بلافاصله درخواست‌های بعدی به فضای مشترک را رد کند. دسترسی داده در سرور به athlete_id مجاز محدود شود؛ هیچ تکیه بر role ارسال‌شده از کلاینت. نرخ تلاش ورود محدود (راهکار پایدار در DB یا لایه ورودی؛ بدون Redis). هیچ رمز و توکن در URL، فایل نمونه، مخزن یا لاگ قرار نگیرد.

| عمل | ورزشکار | مربی فعال | مربی لغوشده |
|---|---|---|---|
| خواندن داشبورد و تمرین و مسابقات | بله | بله | خیر |
| مدیریت تمرین طبق مرز هفته | بله | بله | خیر |
| مدیریت مسابقات و هدف | بله | بله | خیر |
| مشاهده/تغییر پروفایل و رمز شخصی | بله | بله | بله (حساب فعال) |
| اعطا/لغو دسترسی مربی | بله | خیر | خیر |

مدیریت مربی در UI صرفاً اعطا/لغو دسترسی حساب از قبل ایجادشده است؛ ارسال دعوتنامه، ثبت‌نام عمومی و مدیریت چند ورزشکار خارج از MVP.

## ۵. مسیرهای رابط کاربری و قرارداد خدمات

| صفحه | مسیر |
|---|---|
| ورود | /login |
| داشبورد | /dashboard |
| برنامه تمرینی | /training?week=YYYY-MM-DD |
| مسابقات | /races |
| تنظیمات | /settings |

فرم‌های ثبت و ویرایش مطابق پروتوتایپ تأییدشده. رابط فارسی RTL و mobile-first. حالت‌های loading، empty، error، success و conflict؛ پیام خطای فارسی؛ تأیید قبل از حذف. داده‌های صفحه محافظت‌شده با کش عمومی ذخیره نشوند. عملیات مشترک پس از ثبت، بازخوانی اطلاعات را انجام دهد.

قرارداد پیشنهادی داخلی (Route Handlers یا معادل Server Actions؛ برای کاهش پیچیدگی از اجرای دو مسیر تکراری خودداری شود). پاسخ‌ها شامل داده یا کد و پیام خطای قابل نمایش باشند؛ `401` ورود لازم، `403` دسترسی یا هفته قفل، `404` رکورد ناموجود/غیرمجاز، `409` تداخل نسخه یا هفته مقصد غیرخالی، `422` داده نامعتبر. شناسه ورزشکار مجاز از نشست و DB است، نه ورودی دلخواه کاربر.

| متد/مسیر پیشنهادی | عملیات |
|---|---|
| GET /api/dashboard | امروز، هفته جاری، مسابقات فعال و هدف |
| GET /api/training?week=... | هفته مشخص با readOnly |
| POST /api/training | ثبت تمرین |
| PATCH /api/training/:id | ویرایش/انتقال با version |
| DELETE /api/training/:id | حذف با version |
| POST /api/training/:id/copy | کپی به تاریخ و نوبت مقصد |
| POST /api/training/copy-week | sourceWeekStart, targetWeekStart |
| GET /api/races | آینده و سوابق |
| POST /api/races | ثبت مسابقه |
| PATCH /api/races/:id | ویرایش با version |
| DELETE /api/races/:id | حذف با version |
| POST /api/races/:id/primary | تعیین/حذف هدف، با version |
| GET/PATCH /api/account | پروفایل شخصی |
| POST /api/account/password | تغییر رمز |
| GET/POST /api/coach-access | مشاهده/اعطا/لغو دسترسی، فقط ورزشکار |

ورود و خروج از سازوکار Auth.js استفاده می‌کنند؛ مسیرهای فوق داخلی‌اند و قرارداد عمومی تجاری نیستند. جزئیات شکل درخواست و پاسخ هنگام تدوین Issue هر ماژول تثبیت شود.

## ۶. ساختار مخزن

```text
athlete-os/
  docs/
    BRD.md
    TECHNICAL-DESIGN.md
    prototype.html
  src/
    app/                 # routes and layouts
    components/          # UI shared and RTL
    features/            # auth, training, races, dashboard, settings
    lib/                 # db, validation, dates, authorization
  prisma/                # schema and migrations
  scripts/               # secure user setup/reset
  tests/                 # unit, integration, e2e
  AGENTS.md
  README.md
  .env.example           # placeholders only
  .gitignore
  Dockerfile
  compose.yaml
  package.json
  lockfile
```

`main` عملیاتی، `staging` پیش‌انتشار، `feature/*` برای Issue. GitHub Actions: نصب از lockfile، lint، typecheck، unit/integration tests و build؛ PR بازبینی شود. تست E2E قبل انتشار. `.env` و داده واقعی و اطلاعات شخصی وارد Git نشوند. محیط staging/local از production جدا؛ هر محیط دیتابیس و secret مستقل.

## ۷. استقرار و عملیات

Docker multi-stage، اجرای غیر root، پورت تنظیم‌شده، PostgreSQL پایدار با دسترسی خصوصی، HTTPS. متغیرهای محیطی `DATABASE_URL`, `AUTH_SECRET` و در صورت نیاز تنظیمات URL/proxy طبق نسخه Auth.js؛ secrets در پنل، نه سورس. Migration با `prisma migrate deploy` به‌صورت مرحله مستقل انتشار و فقط یک‌بار؛ نسخه قبلی اپ و بکاپ قبل migration ناسازگار؛ rollback اپ با توجه به سازگاری schema. Health endpoint ساده، readiness با DB بدون افشای جزئیات. لاگ ساختاریافته بدون PII یا credential. بکاپ روزانه و یک تست بازیابی پیش از انتشار؛ پیشنهاد نگهداری حداقل ۷ نسخه و هدف از دست رفتن داده حداکثر ۲۴ ساعت، مشروط به امکانات سرویس. منابع شروع تخمینی ۱ vCPU و ۱ GiB RAM برای اپ؛ DB متناسب با پلن و اندازه واقعی؛ تعرفه، قابلیت شبکه خصوصی، بکاپ و migration/CI دارکوب در فاز راه‌اندازی و استقرار تأیید شوند. هیچ سرویس خریداری نشده است.

## ۸. معیارهای آزمون

- تقویم: شنبه/جمعه، مرز نیمه‌شب تهران، اسفند و سال کبیسه، معادل شمسی/میلادی، تاریخ امروز/گذشته، داده تاریخ در محیط با timezone متفاوت.
- تمرین: چند جلسه در نوبت، مستقل بودن کپی، قفل هفته گذشته در تمام عملیات و هر دو نقش، کپی هفته مقصد دارای استراحت، عملیات اتمیک و درخواست همزمان.
- مسابقه: روزشمار امروز و آینده، وضعیت گذشته، حذف/لغو/تغییر تاریخ هدف، انتخاب همزمان هدف و حداکثر یک هدف معتبر.
- دسترسی: کاربر بدون نشست، مربی لغوشده با نشست قبلی، کنترل مالکیت داده، منع تغییر دسترسی توسط مربی، تغییر رمز، تضاد همزمان ویرایش.
- UX: موبایل و دسکتاپ، RTL، فرم و خطای فارسی، داده مشترک بعد از بازخوانی، حالت خالی، ماندگاری پس از ورود مجدد.
- انتشار: اجرای migration روی DB خالی و ارتقا، restart بدون از دست رفتن اطلاعات، بکاپ/restore، HTTPS و سلامت سرویس.

## ۹. تصمیمات پیشنهادی و موارد باز

این سند طراحی پیشنهادی است و هنوز کد یا زیرساخت واقعی نساخته‌ایم. نحوه ایجاد حساب با دستور مدیریتی، بازیابی دستی رمز، حذف فیزیکی رکورد، استفاده از version برای تضاد همزمان، عدم push بلادرنگ، و انتخاب ابزارهای فنی تصمیمات پیشنهادی طراحی‌اند؛ تغییر دامنه BRD نیستند. نسخه دقیق وابستگی‌ها، روش تبدیل تقویم، سازگاری احراز هویت و دسترسی‌ها، تعرفه و امکانات فعلی دارکوب در فاز راه‌اندازی/استقرار بررسی می‌شوند. نمونه HTML فقط مرجع رابط است؛ به دیتابیس مرکزی یا احراز هویت واقعی متصل نیست.

## ۱۰. شرط عبور به Project Setup

تأیید استک و معماری، روش ساخت حساب‌های اولیه و بازیابی رمز؛ سپس ایجاد مخزن خصوصی، تهیه AGENTS.md و README، ایجاد پروژه و اجرای محلی با DB آزمایشی، قفل نسخه‌ها و CI. تا عبور تست‌های اولیه، هیچ سرویس production خریداری یا فعال نشود.


### Workout Plan persistence
Each TrainingSession may own one WorkoutPlan. The plan payload is stored as validated JSONB because the four sport-specific shapes evolve independently; all writes are server-validated against the session's immutable sport context, version checked, and scoped through the athlete lock. Only the assigned coach may mutate plans; athlete and coach can read. Copy operations deep-copy the plan JSON into a new plan row, and deleting a session cascades its plan. Workout plan JSON is not an executable instruction source and never controls authorization.


### Workout Plan release migration
The Workout Plan migration is additive. The candidate image contains the new migration under `/app/operator` and readiness checks for `workout_plans`. After deploying that image, readiness can remain 503 until the migration runs; liveness `/api/health` is independent. Run `cd /app/operator && npm run db:migrate` in the new pod terminal, then confirm `/api/readiness` returns 200. Back up PostgreSQL before rollout. Do not wait for readiness to become healthy before applying this migration.
