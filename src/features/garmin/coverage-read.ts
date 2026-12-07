import { Prisma } from "@prisma/client";
import { db } from "../../lib/db";
import { activity, fitness, health, hrv, sleep } from "./metrics";
import { budgetedQuery } from "./analytics-budget";

type Definition = { id: string; label: string; dataset: string; path: string; kind: string; prefix: string; unit: string };
const metric = (dataset: string, key: string, label: string, kind = "number", prefix = "", unit = "روز"): Definition =>
  ({ id: dataset + ":" + key, label, dataset, path: key, kind, prefix, unit });

const definitions: Definition[] = [
  ...Object.entries(health).map(([key, value]) => metric("health", key, value[0])),
  ...Object.entries(sleep).map(([key, value]) => metric("sleep", key, value[0],
    ["sleepQualityTypePK", "breathingDisruptionSeverity", "sleepStartTimestampGMT", "sleepEndTimestampGMT"].includes(key) ? "scalar" : "number")),
  ...Object.entries(hrv).map(([key, value]) => metric("hrv", key, value[0], key.endsWith(".status") ? "scalar" : "number")),
  metric("fitness", "vo2MaxPreciseValue", fitness.generic[0], "vo2", "generic:"),
  metric("fitness", "vo2MaxValue", fitness.cycling[0], "vo2", "cycling:"),
  metric("detail", "summaryDTO.lactateThresholdHeartRate", fitness.threshold[0], "positive", "", "فعالیت"),
  ...Object.entries(activity).filter(([key]) => key !== "lactateThresholdHeartRate").map(([key, value]) =>
    metric("activity", key, value[0], key === "trainingEffectLabel" || key === "directWorkoutFeel" ? "scalar" : "number", "", "فعالیت")),
  metric("heart", "heartRateValues", "روند ضربان و میانگین ضربان روزانه", "heartSamples"),
  metric("hrv", "hrvReadings", "روند شبانه HRV", "hrvSamples"),
  metric("sleep", "dailyNapDTOS", "جزئیات چرت", "napSamples"),
];

export type Coverage = { dataset: string; first: Date | null; last: Date | null; count: number };
export type MetricCoverage = Coverage & { id: string; label: string; unit: string };

export async function readGarminCoverage(athleteId: string) {
  // Called only by the owner Settings page, with the authenticated athlete profile.
  // Aggregate in SQL: never transfer raw payloads or FIT samples to the UI.
  const [datasets, metrics, jobs, failures, active] = await Promise.all([
    budgetedQuery(tx => tx.$queryRaw<Coverage[]>`
      SELECT dataset, MIN(date) AS first, MAX(date) AS last, COUNT(*)::int AS count
      FROM garmin_records WHERE "athleteId" = ${athleteId}::uuid AND dataset <> 'fit'
      GROUP BY dataset
      UNION ALL
      SELECT 'fit_raw', MIN(a.date), MAX(a.date), COUNT(DISTINCT f."activityId")::int
      FROM garmin_file_links f LEFT JOIN garmin_records a
        ON a."athleteId" = f."athleteId" AND a.dataset = 'activity' AND a."sourceKey" = f."activityId"
      WHERE f."athleteId" = ${athleteId}::uuid
      UNION ALL
      SELECT 'fit', MIN(a.date), MAX(a.date), COUNT(DISTINCT f."activityId")::int
      FROM garmin_file_links f LEFT JOIN garmin_records a
        ON a."athleteId" = f."athleteId" AND a.dataset = 'activity' AND a."sourceKey" = f."activityId"
      WHERE f."athleteId" = ${athleteId}::uuid AND f.status = 'decoded'
        AND EXISTS (SELECT 1 FROM garmin_records r WHERE r."athleteId" = f."athleteId"
          AND r.dataset = 'fit' AND r."sourceKey" = f."activityId" || ':' || f.hash)
    `),
    budgetedQuery(tx => tx.$queryRaw<MetricCoverage[]>`
      WITH defs(id, label, dataset, path, kind, prefix, unit) AS (
        VALUES ${Prisma.join(definitions.map(d => Prisma.sql`(${d.id}, ${d.label}, ${d.dataset}, ${d.path}, ${d.kind}, ${d.prefix}, ${d.unit})`))}
      ), observations AS (
        SELECT d.id, r.date, r."sourceKey", d.unit
        FROM defs d JOIN garmin_records r ON r."athleteId" = ${athleteId}::uuid AND r.date IS NOT NULL
          AND (r.dataset = d.dataset OR (d.dataset = 'activity' AND r.dataset = 'detail')
            OR (d.dataset = 'health' AND d.path IN ('restingHeartRate','minHeartRate','maxHeartRate') AND r.dataset = 'heart'))
          AND (d.prefix = '' OR r."sourceKey" LIKE d.prefix || '%')
        CROSS JOIN LATERAL (SELECT CASE WHEN r.dataset = 'detail' AND d.dataset = 'activity'
          THEN r.data #> string_to_array('summaryDTO.' || d.path, '.')
          ELSE r.data #> string_to_array(d.path, '.') END AS v) field
        WHERE CASE
          WHEN d.dataset = 'health' AND d.path = 'averageHeartRate' THEN false
          WHEN d.kind = 'vo2' THEN
            (jsonb_typeof(r.data->'vo2MaxPreciseValue') = 'number' AND r.data->'vo2MaxPreciseValue' > '0'::jsonb)
            OR (jsonb_typeof(r.data->'vo2MaxValue') = 'number' AND r.data->'vo2MaxValue' > '0'::jsonb)
          WHEN d.kind IN ('heartSamples','hrvSamples','napSamples') THEN EXISTS (
            SELECT 1 FROM garmin_samples s WHERE s."athleteId" = r."athleteId"
              AND s.dataset = r.dataset AND s."sourceKey" = r."sourceKey"
              AND s.series = CASE d.kind WHEN 'heartSamples' THEN 'heartRate' WHEN 'hrvSamples' THEN 'hrv' ELSE 'nap' END
              AND s.value IS NOT NULL AND s.value >= 0 AND s."occurredAt" IS NOT NULL)
          WHEN d.kind = 'scalar' THEN (jsonb_typeof(field.v) = 'string' AND field.v <> '""'::jsonb)
            OR (jsonb_typeof(field.v) = 'number' AND field.v >= '0'::jsonb)
          WHEN d.kind = 'positive' THEN jsonb_typeof(field.v) = 'number' AND field.v > '0'::jsonb
          ELSE jsonb_typeof(field.v) = 'number' AND field.v >= '0'::jsonb END
      )
      SELECT d.id, d.label, d.dataset, d.unit, MIN(o.date) AS first, MAX(o.date) AS last,
        (CASE WHEN d.unit = 'روز' THEN COUNT(DISTINCT o.date) ELSE COUNT(DISTINCT o."sourceKey") END)::int AS count
      FROM defs d LEFT JOIN observations o ON o.id = d.id
      WHERE NOT (d.dataset = 'health' AND d.path = 'averageHeartRate')
      GROUP BY d.id, d.label, d.dataset, d.unit ORDER BY d.dataset, d.id
    `),
    db.garminJob.groupBy({ by: ["dataset"], where: { athleteId }, _max: { lastSuccess: true } }),
    db.garminJob.groupBy({ by: ["dataset"], where: { athleteId, lastError: { not: null } }, _count: true }),
    db.garminJob.groupBy({ by: ["dataset"], where: { athleteId, leaseUntil: { gt: new Date() } }, _count: true }),
  ]);
  return { datasets, metrics, jobs, failures, active };
}
