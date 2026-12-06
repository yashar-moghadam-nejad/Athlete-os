import type { Prisma } from "@prisma/client";
import { maxAnalyticsDays } from "../../lib/analytics-range";
import { diff, validISO } from "../../lib/dates";
import { db } from "../../lib/db";

export function assertAnalyticsWindow(from: string, to: string) {
  if (!validISO(from) || !validISO(to) || from > to || diff(to, from) >= maxAnalyticsDays) {
    throw new RangeError("Invalid analytics window");
  }
}

export function budgetedQuery<T>(read: (tx: Prisma.TransactionClient) => Promise<T>) {
  return db.$transaction(async tx => {
    await tx.$executeRaw`SET LOCAL statement_timeout = '2s'`;
    return read(tx);
  }, { maxWait: 1000, timeout: 3500 });
}

export const rangeTooDense = "تعداد داده‌ها در این بازه زیاد است. برای نمایش کامل، بازه کوتاه‌تری انتخاب کنید.";
