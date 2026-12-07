import { diff, jalali, parseCalendar, plus, today, validISO, weekStart } from "./dates.ts";
export const maxAnalyticsDays = 366;
export type RangeQuery = Record<string, string | string[] | undefined>;
export const param = (q: RangeQuery, k: string) => typeof q[k] === "string" ? q[k] : undefined;
export function monthStart(date: string, offset = 0) {
  const [year, month] = jalali(date).split("-").map(Number);
  const index = year * 12 + month - 1 + offset;
  return parseCalendar(`${Math.floor(index / 12)}-${index % 12 + 1}-1`, "persian")!;
}
export function resolveAnalyticsRange(query: RangeQuery, section: string, current = today()) {
  const raw = param(query, "range") ?? (section === "fitness" ? "half" : section === "health" ? "day" : section === "activities" ? "all" : "week");
  const range = ["day", "week", "month", "quarter", "half", "year", "custom", "all"].includes(raw) ? raw : "day";
  // Charts keep a bounded annual window even when browsing all history.
  const annual = range === "year" || (range === "all" && section !== "activities");
  const calendar = param(query, "calendar") ?? "gregorian";
  const input = (key: string) => { const raw = param(query, key); return raw ? parseCalendar(raw, calendar) : null; };
  const inputFrom = input("from"), inputTo = input("to");
  const invalid = ["from", "to"].some(k => param(query, k) && !input(k));
  const anchor = inputFrom && inputFrom >= "1980-01-01" && inputFrom <= current ? inputFrom : current;
  let from = anchor, end = anchor;
  if (range === "week") { from = weekStart(anchor); end = plus(from, 6); }
  const months = range === "half" ? 6 : range === "quarter" ? 3 : range === "month" ? 1 : 0;
  if (months) { from = monthStart(anchor, 1 - months); end = plus(monthStart(anchor, 1), -1); }
  if (annual) { from = parseCalendar(jalali(anchor).slice(0,4) + "-01-01", "persian")!; end = plus(monthStart(from, 12), -1); }
  let error = invalid ? "تاریخ واردشده معتبر نیست؛ بازه پیش‌فرض نمایش داده می‌شود." : undefined;
  if (inputFrom && inputFrom > current || inputTo && inputTo > current) error = "تاریخ آینده برای تحلیل تاریخی مجاز نیست؛ بازه تا امروز محدود شد.";
  if (range === "custom") {
    end = inputTo ?? current;
    if (end < from) { error = "تاریخ پایان باید پس از شروع باشد؛ امروز نمایش داده می‌شود."; from = current; end = current; }
  }
  if (!validISO(from) || from < "1980-01-01") from = "1980-01-01";
  if (range === "custom" && diff(end, from) >= maxAnalyticsDays) {
    end = plus(from, maxAnalyticsDays - 1);
    error = "بازه به ۳۶۶ روز محدود شد. برای ادامه تاریخچه، بازه بعد را انتخاب کنید.";
  }
  const to = end > current ? current : end;
  const length = diff(end, from) + 1;
  const shift = (direction: number) => months || annual
    ? monthStart(from, direction * (months || 12) + Math.max(0, months - 1)) : plus(from, direction * length);
  return { from, to, end, anchor, range, partial: end > current, previous: shift(-1), next: shift(1), error };
}
