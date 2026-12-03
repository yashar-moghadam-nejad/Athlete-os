import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { Prisma, PrismaClient } from "@prisma/client";
import { Encoder, Profile } from "@garmin/fitsdk";
import { zipSync } from "fflate";
import { GarminError } from "../src/features/garmin/client.mjs";
import { claim, processJob, reprocessFit } from "../src/features/garmin/worker.mjs";

test("Garmin PostgreSQL archive replay, corrections, fencing, independent retry and shared FIT content", async () => {
  assert.equal(new URL(process.env.DATABASE_URL ?? "").pathname, "/athlete_os_test");
  const db = new PrismaClient();
  const who = await db.user.create({ data: {
    email: randomUUID() + "@example.invalid", displayName: "Synthetic runner", role: "ATHLETE",
    passwordHash: "fixture-no-login", athleteProfile: { create: {} },
  }, include: { athleteProfile: true } });
  const athleteId = who.athleteProfile.id;
  const config = { today: "2024-02-29", historyStart: "2024-02-29", overlap: 1, interval: 60, profileId: "123" };
  const makeJob = (dataset, subject = "") => {
    const key = { athleteId, dataset, subject };
    return db.garminJob.upsert({ where: { athleteId_dataset_subject: key }, create: key,
      update: { dueAt: new Date(), cursor: Prisma.DbNull } });
  };
  const get = payload => ({ get: async () => Buffer.from(JSON.stringify(payload)) });
  const only = { athleteId };
  const claimAndRun = async client => processJob(db, await claim(db, athleteId), client, config);
  try {
    await db.garminConnection.create({ data: { athleteId, providerId: "123" } });
    await makeJob("health", "history");
    await makeJob("health");
    const concurrent = await Promise.all([claim(db, athleteId), claim(db, athleteId)]);
    assert.equal(concurrent.filter(Boolean).length, 1);
    const stale = concurrent.find(Boolean);
    await db.garminJob.update({ where: { athleteId_dataset_subject: { athleteId, dataset: stale.dataset, subject: stale.subject } },
      data: { leaseUntil: new Date(0) } });
    const job = await claim(db, athleteId);
    assert.ok(job.fence > stale.fence);
    const daily = { calendarDate: "2024-02-29", userProfileId: 123, totalKilocalories: 850, totalSteps: 0, future: { anything: true } };
    assert.deepEqual(await processJob(db, job, get(daily), config), { inserted: 1, updated: 0, unchanged: 0, error: null });
    assert.equal((await processJob(db, stale, get({ ...daily, totalKilocalories: 10 }), config)).error, "lease_lost");
    await db.garminJob.deleteMany({ where: only });
    for (const value of [850, 850, 1620, 2840]) {
      await makeJob("health", "history");
      const result = await claimAndRun(get({ ...daily, totalKilocalories: value }));
      assert.equal(value === 850 ? result.unchanged : result.updated, 1);
    }
    assert.equal(await db.garminRecord.count({ where: only }), 1);
    assert.equal(await db.garminArchive.count({ where: only }), 3);
    const updated = await db.garminRecord.findFirst({ where: only });
    assert.equal(updated.data.totalKilocalories, 2840);
    assert.equal(updated.data.totalSteps, 0);
    assert.deepEqual(updated.data.future, daily.future);
    await db.garminJob.deleteMany({ where: only });
    await makeJob("heart", "history");
    const heart = { calendarDate: { localDate: "2024-02-29" }, userProfilePK: 123,
      heartRateValueDescriptors: [{ key: "timestamp", index: 0 }, { key: "heartrate", index: 1 }],
      heartRateValues: [[1709164800000, 80], [1709164800000, null]],
    };
    await claimAndRun(get(heart));
    await makeJob("heart", "history");
    await claimAndRun(get({ ...heart, heartRateValues: [[1709164800000, 81]] }));
    assert.equal(await db.garminSample.count({ where: only }), 2);
    await db.garminJob.deleteMany({ where: only });
    await makeJob("sleep", "history");
    assert.equal((await claimAndRun(get({ unexpected: true }))).error, "invalid_shape");
    assert.equal(await db.garminArchive.count({ where: { athleteId, dataset: "sleep" } }), 1);
    await makeJob("catalog");
    assert.equal((await claimAndRun(get([{ key: "future", parent: "other" }]))).inserted, 1);
    await db.garminJob.deleteMany({ where: only });
    await makeJob("activity", "history");
    const activities = [{ activityId: 100, ownerId: 123, activityType: { typeKey: "triathlon" } },
      { activityId: 101, ownerId: 123, parentId: 100, activityType: { typeKey: "running" } }];
    assert.equal((await claimAndRun(get(activities))).inserted, 2);
    const stored = await db.garminJob.findFirst({ where: { athleteId, dataset: "activity" } });
    assert.equal(stored.cursor.offset, 2);
    await db.garminJob.deleteMany({ where: { athleteId, dataset: { in: ["detail", "fit"] } } });
    assert.equal((await claimAndRun(get(activities))).error, "pagination_stalled");
    assert.equal((await db.garminJob.findFirst({ where: { athleteId, dataset: "activity" } })).cursor.offset, 2);
    assert.equal(await db.garminRecord.count({ where: { athleteId, dataset: "activity", parentId: null } }), 1);
    await db.garminJob.deleteMany({ where: only });
    await makeJob("detail", "100");
    await claimAndRun(get({ activityId: 100, userProfileId: 123, summaryDTO: { calories: 100 },
      metadataDTO: { childIds: [101], lastUpdateDate: "2024-02-29T19:00:00.000" } }));
    await db.garminJob.deleteMany({ where: only });
    await makeJob("detail", "100");
    await claimAndRun(get({ activityId: 100, userProfileId: 123, summaryDTO: { calories: 1 },
      metadataDTO: { childIds: [], lastUpdateDate: "2024-02-29T14:00:00.000" } }));
    const detail = await db.garminRecord.findFirst({ where: { athleteId, dataset: "detail" } });
    assert.equal(detail.calories, 100);
    assert.deepEqual(detail.data.metadataDTO.childIds, [101]);
    await db.garminJob.deleteMany({ where: only });
    const encoder = new Encoder();
    const timestamp = new Date("2024-02-29T12:00:00Z");
    encoder.onMesg(Profile.MesgNum.FILE_ID, { type: "activity", manufacturer: "development", timeCreated: timestamp });
    encoder.onMesg(Profile.MesgNum.RECORD, { timestamp, heartRate: 123 });
    const valid = encoder.close();
    for (const [subject, bytes] of [["100", valid], ["101", valid], ["102", valid.slice(0, -1)]]) {
      await makeJob("fit", subject);
      const response = await claimAndRun({ get: async () => Buffer.from(zipSync({ "synthetic.fit": bytes })) });
      assert.equal(response.error, subject === "102" ? "fit_decode" : null);
    }
    const links = await db.garminFileLink.findMany({ where: only, orderBy: { activityId: "asc" } });
    assert.equal(links.length, 3);
    assert.equal(links[0].hash, links[1].hash);
    assert.equal(links[2].status, "decode_failed");
    assert.equal(await reprocessFit(db, athleteId, "100"), 1);
    assert.equal(await db.garminSample.count({ where: { athleteId, dataset: "fit", series: "recordMesgs" } }), 2);
    await makeJob("health");
    await db.garminJob.updateMany({ where: { athleteId, dataset: "health" },
      data: { cursor: { through: "2024-02-20" } } });
    assert.equal((await claimAndRun({ get: async path => {
      assert.match(path, /calendarDate=2024-02-21$/);
      return Buffer.from('{"calendarDate":"2024-02-21","userProfileId":123,"totalSteps":1}');
    } })).inserted, 1);
    const catchUp = await db.garminJob.findFirst({ where: { athleteId, dataset: "health" } });
    assert.equal(catchUp.cursor.day, "2024-02-22");
    await db.garminJob.deleteMany({ where: { athleteId, dataset: "health" } });
    await makeJob("catalog");
    assert.equal((await claimAndRun({ get: async () => { throw new GarminError("quota", new Date(Date.now() + 120_000)); } })).error, "quota");
    assert.equal(await claim(db, athleteId), null);
  } finally {
    await db.garminConnection.delete({ where: only });
    await db.athleteProfile.delete({ where: { id: athleteId } });
    await db.user.delete({ where: { id: who.id } });
    await db.$disconnect();
  }
});
