# Athlete OS

وب‌اپلیکیشن شخصی ورزشکار و مربی — MVP فعلی: مسابقات و آنالیز بدنی. [تغییر دامنه ۲ دسامبر ۲۰۲۶](docs/SCOPE-20261202.md).

## وضعیت
بسته راه‌اندازی اولیه است؛ اپلیکیشن Next.js هنوز تولید یا build نشده و دیتابیس متصل نیست. این فایل‌ها را به مخزن خصوصی منتقل کنید. پروتوتایپ `docs/prototype.html` صرفاً مرجع رابط کاربری است و احراز هویت واقعی ندارد.

## مرجع‌ها
- `docs/BRD.md`: نیازمندی‌های تایید شده
- `docs/TECHNICAL-DESIGN.md`: معماری تایید شده
- `docs/prototype.html`: نمونه تعاملی رابط
- `AGENTS.md`: دستورالعمل Codex

## راه‌اندازی محلی
1. Git و Node.js LTS سازگار با نسخه Next.js و Docker Desktop را نصب کنید. Docker را اجرا کنید.
2. در مخزن خصوصی، با Codex طبق `AGENTS.md` پروژه Next.js را ایجاد کنید. CLI رسمی را در پوشه موقت خالی اجرا کنید و فایل‌های scaffold را بدون بازنویسی مستندات، README و قواعد gitignore به ریشه مخزن منتقل کنید. نسخه‌های نصب‌شده و package-lock.json را ثبت کنید.
3. برای DB آزمایشی، `Copy-Item .env.example .env` را در PowerShell اجرا کنید. مقدار `POSTGRES_PASSWORD` را با یک رمز تصادفی قوی hex و مقدار `DATABASE_URL` را با همان رمز جایگزین کنید. `AUTH_SECRET` مستقل نیز تولید کنید؛ فایل .env را commit نکنید. می‌توانید برای تولید هر مقدار مستقل از `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` استفاده کنید.
4. `docker compose up -d db` و سپس `docker compose ps` و `docker compose exec db pg_isready -U athlete -d athlete_os` را اجرا کنید. این فقط سلامت DB را بررسی می‌کند؛ اتصال برنامه باید جداگانه تست شود.
5. پس از scaffold، `npm ci`، `npm run lint`، `npx tsc --noEmit`، `npm run build` و `npm run dev` را اجرا کنید. صفحه `http://localhost:3000` باید قابل مشاهده باشد. در صورت نبود اسکریپت lint، ابتدا اسکریپت ESLint را طبق نسخه نصب‌شده تنظیم کنید.
6. پس از تأیید، commit و push به staging. مهاجرت Prisma و احراز هویت در Issue بعدی.

## نکات
compose.yaml فقط برای توسعه محلی است؛ PostgreSQL به 127.0.0.1 محدود شده است. اگر پورت 5432 اشغال است پورت میزبان و DATABASE_URL را با هم تغییر دهید. برای توقف از `docker compose stop` استفاده کنید؛ حذف volume داده‌ها را از بین می‌برد. برای production از سرویس جداگانه و secrets پنل استفاده شود. هیچ سرویس دارکوبی ایجاد نشده است.
