import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { hash } from "argon2";
import { asDate, plus, today } from "../../src/lib/dates.ts";
import { group } from "../../src/features/garmin/adapters.mjs";

export const sports = [
  ["running", { averageRunCadence: 171, strideLength: 109, groundContactTime: 255, elevationGain: 43 }],
  ["treadmill_running", { averageRunCadence: 162, strideLength: 103, groundContactTime: 265 }],
  ["lap_swimming", { averageSWOLF: 42, poolLength: 25, numberOfActiveLengths: 28, totalNumberOfStrokes: 520 }],
  ["cycling", { averagePower: 183, averageBikeCadence: 83, normalizedPower: 198 }],
  ["strength_training", { totalSets: 3, totalReps: 36 }],
  ["multisport", {}],
  ["indoor_cycling", { averagePower: 165, averageBikeCadence: 77 }],
  ["open_water_swimming", { averageStrokeCadence: 31, averageStrokeDistance: 1.4 }],
  ["walking", { averageSpeed: 1.4 }], ["hiking", { elevationGain: 460 }], ["yoga", {}],
  ["track_running", {}], ["trail_running", { elevationGain: 320 }], ["indoor_running", {}],
  ["road_biking", { averagePower: 174 }], ["mountain_biking", { elevationGain: 370 }],
  ["gravel_cycling", { averagePower: 167 }], ["swimming", { averageSWOLF: 44 }],
  ["pilates", {}], ["hiit", {}], ["elliptical", {}], ["indoor_rowing", { averageStrokeCadence: 29 }],
  ["triathlon", {}], ["resort_skiing", { elevationLoss: 950 }], ["scuba_diving", { maxDepth: 16, bottomTime: 1300 }],
  ["soccer", {}], ["tennis", {}], ["motorcycling", {}], ["audit_future_sport", { auditSourceOnly: 12 }],
  [null, {}], ["duathlon", {}], ["swimrun", {}], ["transition", {}], ["golf", {}], ["paddleboarding", { averageStrokeCadence: 24 }], ["automotive", {}],
];

export function assertIsolation() {
  const database = new URL(process.env.DATABASE_URL ?? "");
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(database.hostname));
  assert.equal(database.pathname, "/athlete_os_test");
  assert.equal(process.env.GARMIN_SCHEDULER_ENABLED, "false");
  assert.equal(process.env.AUTH_URL, "http://localhost:3000");
  assert.ok(!process.env.GARMIN_PERSONAL_API_KEY);
}

export async function makeFixture(db) {
  const now = today(), tag = randomUUID(), secret = randomBytes(24).toString("hex");
  const passwordHash = await hash(secret);
  const labels = { ATHLETE: "ورزشکار آزمایشی", COACH: "مربی آزمایشی", VIEWER: "مشاهده‌گر آزمایشی", EMPTY: "حساب آزمایشی بدون داده" };
  const user = async role => db.user.create({ data: {
    email: `${role.toLowerCase()}-${tag}@example.invalid`, role: role === "EMPTY" ? "ATHLETE" : role,
    displayName: labels[role], passwordHash, mustChangePassword: false,
    ...(["EMPTY", "ATHLETE"].includes(role) && { athleteProfile: { create: {} } }),
  }, include: { athleteProfile: true } });
  const accounts = {};
  for (const role of Object.keys(labels)) accounts[role] = await user(role);
  const athlete = accounts.ATHLETE;
  const athleteId = athlete.athleteProfile.id;
  await db.coachAssignment.create({ data: { athleteId, coachUserId: accounts.COACH.id, shareActivities: true, shareRecovery: true } });
  await db.viewerAssignment.create({ data: {
    athleteId, viewerUserId: accounts.VIEWER.id, shareActivities: true, shareHealth: true, shareRecovery: true, shareBody: true, shareRaces: false,
  } });
  const bytes = Buffer.from(`synthetic UI audit fixture ${tag}`);
  const fileHash = createHash("sha256").update(bytes).digest("hex");
  const base = { athleteId, observedAt: new Date(), sourceHash: fileHash };
  const record = (dataset, sourceKey, day, data, extra = {}) => ({ ...base, dataset, sourceKey, date: day ? asDate(day) : null, data, ...extra });
  await db.garminConnection.create({ data: { athleteId, validatedAt: new Date() } });
  await db.garminJob.create({ data: { athleteId, dataset: "health", dueAt: new Date("2100-01-01"), lastSuccess: new Date(Date.now() - 3 * 86400000) } });
  const records = [];
  for (let offset = 1; offset <= 10; offset++) {
    const day = plus(now, -offset);
    records.push(record("sleep", day, day, { sleepScores: { overall: { value: 81 - offset } }, sleepTimeSeconds: 25500,
      sleepStartTimestampGMT: +asDate(day) - 7200000, deepSleepSeconds: 3200, remSleepSeconds: 4800, lightSleepSeconds: 17500 }));
    records.push(record("hrv", day, day, { hrvSummary: { lastNightAvg: 51 - offset / 2, weeklyAvg: 50, status: "BALANCED", baseline: { balancedLow: 42, balancedUpper: 64 } } }));
    if (offset >= 3) records.push(record("health", day, day, { restingHeartRate: 54, averageStressLevel: 23, totalKilocalories: 2380,
      activeKilocalories: 0, bmrKilocalories: 2180, totalSteps: 4200, avgWakingRespirationValue: 14 }));
    if (offset <= 5) records.push(record("fitness", `generic:${day}`, day, { vo2MaxValue: 43 + offset / 2 }));
  }
  for (const [index, [typeKey, metrics]] of sports.entries()) {
    const id = String(700 + index), day = plus(now, -Math.floor(index / 6));
    const groupKey = group(typeKey);
    const occurredAt = new Date(+asDate(day) + (18 - index % 6) * 3600000);
    const activityName = `آزمون ساختگی ${typeKey ?? "نامشخص"}`;
    const distance = groupKey === "swimming" ? 1250 : groupKey === "gym" ? null : 8400;
    const data = { activityName, startTimeLocal: `${day} 21:30:00`, averageSpeed: groupKey === "swimming" ? 1.3 : 3.2,
      averageHR: 138, ...metrics };
    records.push(record("activity", id, day, data, { groupKey, typeKey, occurredAt, duration: 3600, distance }));
    records.push(record("detail", id, day, { summaryDTO: { ...data, trainingEffect: 2.7, hrTimeInZone_2: 1040 },
      ...(id === "705" && { metadataDTO: { childIds: [751, 752, 753] } }) }, { groupKey, typeKey, occurredAt }));
  }
  records.push(record("catalog", "audit_future_sport", null, { displayName: "Catalog label Synthetic Future" }));
  for (const [index, typeKey] of ["indoor_cycling", "transition", "running"].entries()) {
    records.push(record("activity", String(751 + index), now, { activityName: `بخش آزمایشی ${index + 1}` }, {
      groupKey: group(typeKey), typeKey, parentId: "705", occurredAt: new Date(+asDate(now) + index * 3600000), duration: 800,
    }));
  }
  const knownDay = plus(now, -82);
  records.push(record("activity", "790", knownDay, { activityName: "تمرین تاریخی برای آزمون" }, {
    groupKey: "running", typeKey: "running", occurredAt: new Date(+asDate(knownDay) + 36000000), duration: 400,
  }));
  for (let index = 0; index < 35; index++) {
    const day = plus(now, -15 - index);
    records.push(record("activity", String(800 + index), day, { activityName: `سابقه ساختگی ${index + 1}` }, {
      groupKey: "running", typeKey: "running", occurredAt: new Date(+asDate(day) + 36000000), duration: 450,
    }));
  }
  await db.garminFile.create({ data: { hash: fileHash, bytes, length: bytes.length } });
  const recordMesgs = Array.from({ length: 61 }, (_, i) => ({ timestamp: new Date(+asDate(now) + i * 60000).toISOString(),
    heartRate: i === 12 ? null : 125 + i % 20, speed: 3.1 + i / 100, cadence: 80 + i % 7 }));
  for (const id of ["700", "701", "702", "703", "704", "705", "706", "707"]) {
    await db.garminFileLink.create({ data: { athleteId, activityId: id, hash: fileHash, parserVersion: "audit-fixture", status: "decoded" } });
    records.push(record("fit", `${id}:${fileHash}`, now, { recordMesgs,
      lapMesgs: [{ totalTimerTime: 300, totalDistance: 1000, avgHeartRate: 140 }],
      ...(id === "702" && { lengthMesgs: [{ totalTimerTime: 24, totalDistance: 25, swimStroke: "freestyle" },
        { totalTimerTime: 45, lengthType: "idle" }] }),
      ...(id === "704" && { setMesgs: [{ repetitions: 12, weight: 20, duration: 40, setType: "active" }] }),
      ...(id === "705" && { sessionMesgs: [{ sport: "cycling", totalTimerTime: 700 }, { sport: "transition", totalTimerTime: 35 }, { sport: "running", totalTimerTime: 670 }] }),
    }));
  }
  await db.garminRecord.createMany({ data: records });
  await db.bodyAnalysis.createMany({ data: [1, 31, 62].map((offset, index) => ({ athleteId, testDate: asDate(plus(now, -offset)), testTime: "09:15:00",
    device: index === 2 ? "Mediana i35" : "InBody 120", values: { weight: 81 + index, pbf: 18 + index, smm: 38 - index, mbf: 16 + index,
      score: 81, slm_ra: 3.2, mbf_ra: 0.8, slm_la: 3.15, clinic: "آزمایشگاه نمونه" }, createdBy: athlete.id, updatedBy: athlete.id })) });
  await db.race.create({ data: { athleteId, name: "مسابقه آزمایشی", raceType: "RUNNING", raceDate: asDate(plus(now, 17)),
    isPrimary: true, createdBy: athlete.id, updatedBy: athlete.id } });
  return { accounts, secret, athleteId, now, knownDay, fileHash };
}
