import { Prisma } from "@prisma/client";
import { asDate, diff, iso, today } from "../../lib/dates";
import { db } from "../../lib/db";
import { analyticsAthlete, type AnalyticsAccess } from "./access";
import { at, num } from "./metrics";
import { assertAnalyticsWindow, budgetedQuery } from "./analytics-budget";

export type WellnessRow = {
  dataset: string;
  date: Date | null;
  occurredAt: Date | null;
  data: Prisma.JsonValue;
  sourceKey: string;
};

async function dataStatus(athleteId: string, datasets: string[]) {
  const [connection, jobs] = await Promise.all([
    db.garminConnection.findUnique({ where: { athleteId }, select: { enabled: true, validatedAt: true } }),
    db.garminJob.findMany({ where: { athleteId, subject: "", dataset: { in: datasets } }, select: { lastSuccess: true, lastError: true } }),
  ]);
  const latest = jobs.flatMap(job => job.lastSuccess ? [job.lastSuccess] : []).sort((a,b) => +b - +a)[0];
  return { connection, latest, hasError: jobs.some(job => job.lastError), interval: Number(process.env.GARMIN_SYNC_INTERVAL_MINUTES || 60) };
}

export async function readWellness(access: AnalyticsAccess, section: "health" | "recovery" | "fitness", from: string, to: string, hrvTab: boolean) {
  const athleteId = analyticsAthlete(access, section === "fitness" ? "activities" : section);
  const primary = section === "recovery" ? hrvTab ? "hrv" : "sleep" : section;
  const datasets = section === "health" ? ["health", "heart"] : section === "fitness" ? ["fitness", "detail"] : [primary];
  assertAnalyticsWindow(from, to);
  const maxRows = 2048;
  const maxBytes = 16 * 1024 * 1024;
  const [rows, sync] = await Promise.all([
    budgetedQuery(tx => tx.$queryRaw<(WellnessRow & { overBudget: boolean })[]>`
      WITH selected AS MATERIALIZED (
        SELECT dataset, date, "occurredAt", "sourceKey",
          CASE WHEN dataset = 'detail'
            THEN jsonb_build_object('summaryDTO', jsonb_build_object('lactateThresholdHeartRate',
              data #> '{summaryDTO,lactateThresholdHeartRate}'))
            ELSE data END AS data
        FROM garmin_records
        WHERE "athleteId" = ${athleteId}::uuid AND dataset IN (${Prisma.join(datasets)})
          AND date BETWEEN ${from}::date AND ${to}::date
          AND (dataset <> 'detail' OR (jsonb_typeof(data #> '{summaryDTO,lactateThresholdHeartRate}') = 'number'
            AND data #> '{summaryDTO,lactateThresholdHeartRate}' > '0'::jsonb))
        ORDER BY date, "occurredAt", "sourceKey" LIMIT ${maxRows + 1}
      )
      SELECT dataset, date, "occurredAt", "sourceKey", over_budget AS "overBudget",
        CASE WHEN over_budget THEN NULL ELSE data END AS data
      FROM selected
      CROSS JOIN (SELECT COUNT(*) > ${maxRows} OR
        COALESCE(SUM(octet_length(data::text)), 0) > ${maxBytes} AS over_budget FROM selected) budget
      ORDER BY date, "occurredAt", "sourceKey"
    `),
    access.owner ? dataStatus(athleteId, [primary]) : null,
  ]);
  const overBudget = rows[0]?.overBudget ?? false;
  return { rows: overBudget ? [] : rows, sync, overBudget };
}

export const healthMetrics = [
  { id: "sleep", title: "امتیاز خواب", dataset: "sleep", key: "sleepScores.overall.value", unit: "/100", icon: "recovery" },
  { id: "hrv", title: "HRV", dataset: "hrv", key: "hrvSummary.lastNightAvg", unit: "ms", icon: "activities" },
  { id: "heart", title: "ضربان قلب استراحت", dataset: "health", key: "restingHeartRate", unit: "bpm", icon: "health" },
  { id: "energy", title: "کل کالری مصرفی", dataset: "health", key: "totalKilocalories", unit: "kcal", icon: "activities" },
  { id: "stress", title: "میانگین استرس", dataset: "health", key: "averageStressLevel", unit: "/100", icon: "health" },
  { id: "respiration", title: "نرخ تنفس بیداری", dataset: "health", key: "avgWakingRespirationValue", unit: "brpm", icon: "health" },
  { id: "movement", title: "تعداد قدم‌ها", dataset: "health", key: "totalSteps", unit: "", icon: "running" },
] as const;

export const metricArea = (dataset: string): "health" | "recovery" => dataset === "health" ? "health" : "recovery";

export async function readCondition(access: AnalyticsAccess, id: (typeof healthMetrics)[number]["id"], day = today()) {
  const definition = healthMetrics.find(metric => metric.id === id);
  if (!definition) throw new RangeError("Unknown condition metric");
  const { dataset, key } = definition;
  const athleteId = analyticsAthlete(access, metricArea(dataset));
  const rows = await db.garminRecord.findMany({
    where: { athleteId, dataset: { in: id === "heart" ? ["health", "heart"] : [dataset] },
      date: { lte: asDate(day) },
      ...(id === "sleep" ? { OR: [{ data: { path: key.split("."), gte: 0 } },
        { data: { path: ["sleepTimeSeconds"], gte: 0 } }] } : { data: { path: key.split("."), gte: 0 } }) },
    select: { date: true, data: true },
    orderBy: [{ date: "desc" }, { dataset: "asc" }, { sourceKey: "asc" }], take: id === "heart" ? 4 : 2,
  });
  const [current] = rows;
  const date = current?.date && iso(current.date);
  const previous = rows.find(row => row.date && iso(row.date) !== date);
  return {
    date, value: num(at(current?.data, key)), stale: !!date && diff(day, date) > 1,
    sleepSeconds: id === "sleep" ? num(at(current?.data, "sleepTimeSeconds")) : null,
    previousDate: previous?.date && iso(previous.date), previousValue: num(at(previous?.data, key)),
  };
}

export async function readSportFitness(access: AnalyticsAccess, kind: "generic" | "cycling" | "threshold", day = today()) {
  const athleteId = analyticsAthlete(access, "activities");
  const row = await db.garminRecord.findFirst({
    where: { athleteId, date: { lte: asDate(day) },
      ...(kind === "threshold" ? { dataset: "detail", data: { path: ["summaryDTO", "lactateThresholdHeartRate"], gt: 0 } }
        : { dataset: "fitness", sourceKey: { startsWith: kind + ":" }, OR: [
          { data: { path: ["vo2MaxPreciseValue"], gt: 0 } }, { data: { path: ["vo2MaxValue"], gt: 0 } },
        ] }) },
    orderBy: [{ date: "desc" }, { sourceKey: "desc" }], select: { date: true, data: true },
  });
  const value = kind === "threshold" ? num(at(row?.data, "summaryDTO.lactateThresholdHeartRate"))
    : [num(at(row?.data, "vo2MaxPreciseValue")), num(at(row?.data, "vo2MaxValue"))].find(n => n !== null && n > 0) ?? null;
  return { date: row?.date && iso(row.date), value };
}
