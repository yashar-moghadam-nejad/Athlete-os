# Athlete OS V4 delivery

[PR #53](https://github.com/yashar-moghadam-nejad/Athlete-os/pull/53) proposes `feature/athlete-os-v4-foundation` into `staging` at V3 merge `5b676e5eec0199445dd29c423ac3794d8bd14021`. Track acceptance in [#52](https://github.com/yashar-moghadam-nejad/Athlete-os/issues/52).

## Executive summary

V4 moves Garmin analytics reads and shared briefing queries out of server-rendered views, enforces a resolved athlete access context, and reuses the existing metrics and transactional mutation policies. Original FIT sample paging remains available. The staging operator image includes the Viewer provisioner. Current product, architecture and operations have explicit sources, and archived planning documents preserve release history.

| Area | Evidence |
|---|---|
| Implementation | [Audit](AUDIT_REPORT.md), [ADRs](ARCHITECTURE_DECISIONS.md), [debt](TECHNICAL_DEBT.md), [scope](../../product/CURRENT_SCOPE.md). The major changed files are `activity-read.ts`, `wellness-read.ts`, `fit-series.ts`, `briefing.ts`, `access.ts`, `session.ts`, `Dockerfile` and the CI workflow. Removed unreferenced Garmin navigation and lint warnings. No dependency upgrade. |
| Performance | Annual HRV response 144 → 46 ms; activity history 38 → 29 ms; detailed overview 16 → 16 ms; original FIT sample page 125 → 87 ms; 20,000-sample chart 425 → 438 ms within observed variability; dashboard 22 → 20 SQL statements and 39 → 40 ms. [Full measured comparison](PERFORMANCE_COMPARISON.md) |
| Local validation | Production build, lint, typecheck, 27 unit/database/supervisor tests, integration/HTTP, Chromium/axe, PWA, error retry, clean and populated migration scenarios, and synthetic backup restore. [Actual results and limits](VALIDATION_REPORT.md) |
| CI | [Corrected CI validation](https://github.com/yashar-moghadam-nejad/Athlete-os/actions/runs/47558867598) passed Docker staging, scheduler and provisioner checks. The [dependency audit](https://github.com/yashar-moghadam-nejad/Athlete-os/actions/runs/47558867592) passed. |
| GitHub | 33 reviewed, 23 closed with recorded evidence, 10 open including the new tracking issue. Eligible merged branches documented for the owner. Metadata write denied by GitHub. [Housekeeping](REPOSITORY_CLEANUP.md) |
| Live infrastructure | Hosted availability, sync/device acceptance, Garmin terms specific to the account, and physical-device installation remain outside verified scope. |
| Future integration | Reader services and scope available internally. Remaining prerequisites include Garmin terms, platform support, revocable integration credentials, explicit capability registry, minimized contracts and privacy verification. [MCP readiness](../../integrations/MCP_READINESS.md) |

## Rollout and rollback

V4 has no new migration or environment variable. Use the existing Darkube target after separate approval and a verified backup. A target that predates V3 must follow the V3 migration procedure first. Smoke-check readiness, identity roles, grants, worker settings and original FIT behavior. Rollback uses the prior V3-compatible image and its existing runtime configuration. [Deployment](../../operations/DEPLOYMENT.md) · [Backup and recovery](../../operations/BACKUP-RECOVERY.md)

## خلاصه برای مالک

نسخهٔ V4 در PR #53 آمادهٔ بررسی است. خواندن داده‌ها بر اساس دسترسی همان ورزشکار متمرکز شده و نمایش نمونه‌های اصلی FIT حفظ شده است. در آزمون محلی، پاسخ تاریخچهٔ سالانهٔ HRV از ۱۴۴ به ۴۶ میلی‌ثانیه رسید. همهٔ ۲۷ آزمون واحد، پایگاه داده و ناظر اجرا موفق بودند. برای V4 مهاجرت یا متغیر محیطی جدید لازم نیست. بررسی گارمین با حساب واقعی، دارکوب و نصب روی گوشی فیزیکی هنوز باقی است. پیاده‌سازی MCP در مرحلهٔ جداگانه بررسی می‌شود.
