import type { Prisma } from "@prisma/client";
import { param, resolveAnalyticsRange, type RangeQuery } from "../../lib/analytics-range";
import { asDate, diff, iso, plus, validISO, weekStart } from "../../lib/dates";
import { db } from "../../lib/db";
import { analyticsAthlete, type AnalyticsAccess } from "./access";
import { at, object } from "./metrics";
import { assertAnalyticsWindow, budgetedQuery } from "./analytics-budget";
import { trainingSummary, type TrainingRow } from "./training-summary";

export const activityGroups: Record<string, string> = {
  running: "دویدن", cycling: "دوچرخه‌سواری", swimming: "شنا", multisport: "چندورزشی",
  gym: "بدنسازی و تمرین", outdoor: "فضای باز", winter: "ورزش‌های زمستانی", water: "ورزش‌های آبی",
  diving: "غواصی", team: "ورزش‌های تیمی", racket: "ورزش‌های راکتی", motor: "ورزش‌های موتوری", other: "سایر",
};

export const activityPageSize = 24;
export const missingActivityType = "__missing__";
export const natural = (value: string | undefined) => value && /^\d{1,8}$/.test(value) ? Number(value) : 1;
const activityCardSelect = {
  sourceKey: true, data: true, date: true, occurredAt: true,
  groupKey: true, typeKey: true, duration: true, distance: true,
} satisfies Prisma.GarminRecordSelect;

export type ActivityCard = Prisma.GarminRecordGetPayload<{ select: typeof activityCardSelect }>;

export async function readActivityHistory(access: AnalyticsAccess, query: RangeQuery) {
  const athleteId = analyticsAthlete(access, "activities");
  const {from,to,range,anchor} = resolveAnalyticsRange(query,"activities");
  const search = param(query,"q")?.trim().slice(0,100);
  const type = param(query, "type")?.slice(0, 100) || undefined, group = param(query, "group");
  const catalog = await db.garminRecord.findMany({ where: { athleteId, dataset: "catalog" }, select: { sourceKey: true, data: true }, orderBy: { sourceKey: "asc" } });
  const typeNames = Object.fromEntries(catalog.flatMap(row => {
    const name = at(row.data, "displayName") ?? at(row.data, "name");
    return typeof name === "string" && name.trim() ? [[row.sourceKey, name.trim()]] : [];
  })) as Record<string, string>;
  const filters: Prisma.GarminRecordWhereInput = {
    athleteId, dataset: "activity",
    ...(search ? {data:{path:["activityName"],string_contains:search,mode:"insensitive" as const}} : {}),
    ...(group && Object.hasOwn(activityGroups, group) ? { groupKey: group } : {}),
    ...(range !== "all" && (from && validISO(from) || to && validISO(to)) ? { date: {
      ...(from && validISO(from) ? { gte: asDate(from) } : {}), ...(to && validISO(to) ? { lte: asDate(to) } : {}),
    } } : {}),
  };
  const baseWhere: Prisma.GarminRecordWhereInput = { ...filters, parentId: null };
  const where: Prisma.GarminRecordWhereInput = { ...baseWhere, ...(type ? { typeKey: type === missingActivityType ? null : type } : {}) };
  const [aggregate, foundTypes] = await Promise.all([
    db.garminRecord.aggregate({ where, _count: true, _sum: { duration: true, distance: true } }),
    db.garminRecord.groupBy({ by: ["typeKey"], where: { athleteId, dataset: "activity", parentId: null } }),
  ]);
  const page = Math.max(1, Math.min(natural(param(query, "page")), Math.ceil(aggregate._count / activityPageSize)));
  const rows = await db.garminRecord.findMany({ where, orderBy: [
    { occurredAt: { sort: "desc", nulls: "last" } }, { date: { sort: "desc", nulls: "last" } }, { sourceKey: "desc" },
  ], skip: (page - 1) * activityPageSize, take: activityPageSize, select: activityCardSelect });
  const options = [...new Set([...foundTypes.map(row => row.typeKey ?? missingActivityType), ...(type ? [type] : [])])].sort();
  return { to, range, anchor, search, type, group, page, options, typeNames, aggregate, rows };
}

export async function readActivityDetail(access: AnalyticsAccess, id: string, query: RangeQuery) {
  const athleteId = analyticsAthlete(access, "activities"), allowRaw = access.owner;
  if (!/^\d{1,20}$/.test(id)) return null;
  const [records, children, files] = await Promise.all([
    db.garminRecord.findMany({ where: { athleteId, sourceKey: id, dataset: { in: ["detail", "activity"] } } }),
    db.garminRecord.findMany({ where: { athleteId, dataset: "activity", parentId: id }, orderBy: [{ occurredAt: "asc" }, { sourceKey: "asc" }] }),
    db.garminFileLink.findMany({ where: { athleteId, activityId: id }, orderBy: { fetchedAt: "desc" }, select: { hash: true, fetchedAt: true, status: true } }),
  ]);
  const detail = records.find(row => row.dataset === "detail");
  const summary = records.find(row => row.dataset === "activity");
  const row = detail ?? summary;
  if (!row) return null;
  // A missing detail value must not erase a measurement present in the list summary.
  const metrics = { ...object(summary?.data), ...Object.fromEntries(
    Object.entries(object(at(detail?.data, "summaryDTO"))).filter(([, value]) => value !== null),
  ) };
  const requestedHash = allowRaw ? param(query, "file") : undefined;
  const file = files.find(item => item.hash === requestedHash) ?? files.find(item => item.status === "decoded") ?? files[0];
  const requestedTab = param(query, "tab") ?? "overview";
  const group = summary?.groupKey ?? row.groupKey;
  const tab = ["overview", "charts", "laps", "effort", "samples", ...(allowRaw ? ["raw"] : [])].includes(requestedTab)
    ? requestedTab : "overview";
  const decoded = tab !== "overview" && file?.status === "decoded" ? await db.garminRecord.findUnique({
    where: { athleteId_dataset_sourceKey: { athleteId, dataset: "fit", sourceKey: id + ":" + file.hash } }, select: { data: true },
  }) : null;
  return { row, summary, detail, records, children, files, file, requestedHash, group, tab, decoded, metrics };
}

export async function readActivityBriefing(access: AnalyticsAccess, today: string) {
  const athleteId = analyticsAthlete(access, "activities");
  const [week, latest] = await Promise.all([
    db.garminRecord.findMany({ where: { athleteId, dataset: "activity", parentId: null,
      date: { gte: asDate(weekStart(today)), lte: asDate(today) } },
      select: { parentId: true, duration: true, distance: true, groupKey: true } }),
    db.garminRecord.findFirst({ where: { athleteId, dataset: "activity", parentId: null },
      orderBy: [{ occurredAt: { sort: "desc", nulls: "last" } }, { date: { sort: "desc", nulls: "last" } }, { sourceKey: "desc" }],
      select: activityCardSelect }),
  ]);
  return { latest, summary: trainingSummary(week) };
}

export async function readTrainingVolume(access: AnalyticsAccess, from: string, to: string, comparison: boolean) {
  const athleteId = analyticsAthlete(access, "activities");
  const days = diff(to, from) + 1;
  const previousFrom = plus(from, comparison ? -7 : -days), previousTo = plus(to, comparison ? -7 : -days);
  assertAnalyticsWindow(from, to);
  const rowLimit = 8192;
  const rows = await budgetedQuery(tx => tx.$queryRaw<(TrainingRow & {
    date: Date; occurredAt: Date | null; data: Prisma.JsonObject;
  })[]>`
    SELECT date, "occurredAt", "parentId", "groupKey", duration, distance,
      jsonb_build_object(
        'activityTrainingLoad', CASE WHEN jsonb_typeof(data->'activityTrainingLoad') = 'number' THEN data->'activityTrainingLoad' END,
        'trainingEffect', CASE WHEN jsonb_typeof(data->'trainingEffect') = 'number' THEN data->'trainingEffect' END,
        'anaerobicTrainingEffect', CASE WHEN jsonb_typeof(data->'anaerobicTrainingEffect') = 'number' THEN data->'anaerobicTrainingEffect' END
      ) AS data
    FROM garmin_records
    WHERE "athleteId" = ${athleteId}::uuid AND dataset = 'activity' AND "parentId" IS NULL
      AND date BETWEEN ${previousFrom}::date AND ${to}::date
    ORDER BY date, "occurredAt", "sourceKey" LIMIT ${rowLimit + 1}
  `);
  if (rows.length > rowLimit) return null;
  const current = rows.filter(r => r.date && iso(r.date) >= from);
  const previous = rows.filter(r => r.date && iso(r.date) >= previousFrom && iso(r.date) <= previousTo);
  const daily = new Map<string, Map<string, number>>();
  for (const row of current) {
    if (row.duration === null || !row.date) continue;
    const group = row.groupKey ?? "other", day = iso(row.date);
    const durations = daily.get(group) ?? new Map<string, number>();
    durations.set(day, (durations.get(day) ?? 0) + row.duration);
    daily.set(group, durations);
  }
  return {
    days, previousFrom, previousTo, current, daily, summary: trainingSummary(current),
    previousDuration: trainingSummary(previous).duration,
    previousWeekDuration: comparison ? trainingSummary(rows.filter(r => r.date && iso(r.date) < from)).duration : null,
  };
}
