# Deployment and operations

These are owner-controlled rollout instructions. Use the existing Darkube application, private PostgreSQL and trusted HTTPS ingress. Default image target is `staging`; service listens on port 3000. Keep the default non-root entrypoint and command when using the scheduler. `runner` is web-only and `migration` runs Prisma deploy. The scheduler is optional and disabled by default.

| Environment variable | Purpose |
|---|---|
| `DATABASE_URL` | Private PostgreSQL connection. Use a distinct database per environment. |
| `AUTH_SECRET` | Independent high-entropy Auth.js secret for each environment. |
| `AUTH_URL` | Exact public HTTPS origin in hosting; local origin for isolated tests. |
| `AUTH_TRUST_HOST` | Enable only behind ingress that validates Host and overwrites forwarded headers. |
| `POSTGRES_PASSWORD` | Local Compose database only. |
| `GARMIN_*` | Owner-selected runtime settings, including the private Personal API key. [Garmin operations](GARMIN-OPERATIONS.md) |

V4 adds no migration or environment variable. Once separately approved, take a verified backup and check the target migration state. If the target predates V3, follow the [V3 rollout](redesign-v3/DELIVERY.md#migration-instructions) first. In the staging image's trusted terminal, `npm --prefix /app/operator run db:migrate` applies pending migrations against the already configured database. Never run reset against an existing environment.

Deploy the reviewed image with the same runtime variables. Verify liveness and readiness, sign-in for each relevant role, owner-only data and worker state using the existing operational checklist. Roll back to the previous V3-compatible image with its previous runtime settings. V4 requires no data reversal. For a rollback across V3, use its [Viewer precautions](redesign-v3/DELIVERY.md#rollback).

Initial operator provisioning uses `npm --prefix /app/operator run db:provision`. Viewer provisioning uses `node /app/operator/scripts/provision-viewer.mjs`; password reset uses `node /app/operator/scripts/reset-password.mjs`. Supply operator-owned JSON via protected stdin as described in the [README](../README.md#initial-users-and-account-recovery). Do not log passwords or connection strings. Verify account activation and assignments separately.

برای انتشار تأییدشده، ابتدا سلامت نسخه پشتیبان و نشانی محیط را بررسی کنید. پس از جایگزینی تصویر، وضعیت ورود، دسترسی نقش‌ها و زمان آخرین همگام‌سازی را بررسی کنید. برای بازگشت از تصویر قبلی سازگار با V3 استفاده کنید.
