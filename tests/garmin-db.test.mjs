import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { Prisma, PrismaClient } from "@prisma/client";
import { Encoder, Profile } from "@garmin/fitsdk";
import { zipSync } from "fflate";
import { canonicalJson, sha, shift } from "../src/features/garmin/adapters.mjs";
import { GarminError } from "../src/features/garmin/client.mjs";
import { claim, processJob, reprocessFit, reprocessSleepMetadata, retryParseFailures } from "../src/features/garmin/worker.mjs";
import { collectArchiveCoverage } from "../scripts/provider-archive-coverage.mjs";
import pg from "pg";

async function archiveCoverage(athleteId) {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try { return await collectArchiveCoverage(client, athleteId); }
  finally { await client.end(); }
}

test("Garmin PostgreSQL archive replay, corrections, fencing, independent retry and shared FIT content", async () => {
  assert.equal(new URL(process.env.DATABASE_URL ?? "").pathname, "/athlete_os_test");
  const db = new PrismaClient();
  const workerUrl = process.env.TEST_WORKER_DATABASE_URL;
  if (workerUrl) assert.equal(new URL(workerUrl).pathname, "/athlete_os_test");
  const runtime = workerUrl ? new PrismaClient({ datasourceUrl: workerUrl }) : db;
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
  const claimAndRun = async client => processJob(runtime, await claim(runtime, athleteId), client, config);
  try {
    await db.garminConnection.create({ data: { athleteId, providerId: "123" } });
    await makeJob("health", "history");
    await makeJob("health");
    const concurrent = await Promise.all([claim(runtime, athleteId), claim(runtime, athleteId)]);
    assert.equal(concurrent.filter(Boolean).length, 1);
    const stale = concurrent.find(Boolean);
    await db.garminJob.update({ where: { athleteId_dataset_subject: { athleteId, dataset: stale.dataset, subject: stale.subject } },
      data: { leaseUntil: new Date(0) } });
    const job = await claim(runtime, athleteId);
    assert.ok(job.fence > stale.fence);
    const daily = { calendarDate: "2024-02-29", userProfileId: 123, totalKilocalories: 850, totalSteps: 0, future: { anything: true } };
    assert.deepEqual(await processJob(runtime, job, get(daily), config),
      { inserted: 1, updated: 0, unchanged: 0, error: null, status: "succeeded" });
    assert.equal((await processJob(runtime, stale, get({ ...daily, totalKilocalories: 10 }), config)).error, "lease_lost");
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
    await db.garminJob.updateMany({ where: { athleteId, dataset: "sleep" },
      data: { cursor: { day: "2024-02-29", end: "2024-02-29" } } });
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
    // A re-decode replaces the entire decoder snapshot, rather than retaining
    // obsolete fields from a previous profile. Original FIT bytes remain intact.
    const fitWhere = { athleteId_dataset_sourceKey: { athleteId, dataset: "fit", sourceKey: "100:" + links[0].hash } };
    const previousFit = await db.garminRecord.findUniqueOrThrow({ where: fitWhere });
    await db.garminRecord.update({ where: fitWhere, data: { data: { ...previousFit.data, staleSyntheticField: [{ value: 1 }] } } });
    assert.equal(await reprocessFit(runtime, athleteId, "100"), 1);
    assert.equal(Object.hasOwn((await db.garminRecord.findUniqueOrThrow({ where: fitWhere })).data, "staleSyntheticField"), false);
    const coverage = await archiveCoverage(athleteId);
    assert.equal(coverage.complete, true);
    assert.equal(coverage.fit.subjects, 3);
    assert.equal(coverage.fit.failed_links, 1);
    assert.equal(coverage.fit.without_decoded_record, 1);
    assert.equal(coverage.fit.decoded_links_missing_record, 0);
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
    await makeJob("health", "history");
    await db.garminJob.updateMany({ where: { athleteId, dataset: "health" },
      data: { cursor: { day: "2024-02-29", end: "2024-02-29" } } });
    assert.equal((await claimAndRun({ get: async () => { throw new GarminError("response_size"); } })).error, "response_size");
    const oversized = await db.garminJob.findFirstOrThrow({ where: { athleteId, dataset: "health" } });
    assert.deepEqual(oversized.cursor, { day: "2024-02-29", end: "2024-02-29" });
    assert.equal(oversized.dueAt.getUTCFullYear(), 9999);
    assert.equal(oversized.leaseUntil, null);
    await makeJob("catalog");
    assert.equal((await claimAndRun({ get: async () => { throw new GarminError("quota", new Date(Date.now() + 120_000)); } })).error, "quota");
    assert.equal(await claim(runtime, athleteId), null);
  } finally {
    await db.garminConnection.delete({ where: only });
    await db.athleteProfile.delete({ where: { id: athleteId } });
    await db.user.delete({ where: { id: who.id } });
    await db.$disconnect();
    if (runtime !== db) await runtime.$disconnect();
  }
});

test("Garmin recovers legacy cursors and isolates individual failed days without losing stored data", async () => {
  assert.equal(new URL(process.env.DATABASE_URL ?? "").pathname, "/athlete_os_test");
  const db = new PrismaClient();
  const profiles = [];
  const parked = new Date("9999-12-31T00:00:00Z");
  const config = { today: "2026-03-03", historyStart: "2026-01-01", overlap: 7, interval: 60, profileId: "123" };
  const makeProfile = async providerId => {
    const user = await db.user.create({ data: {
      email: randomUUID() + "@example.invalid", displayName: "Synthetic athlete", role: "ATHLETE",
      passwordHash: "fixture-no-login", athleteProfile: { create: { garminConnection: { create: { providerId } } } },
    }, include: { athleteProfile: true } });
    profiles.push(user);
    return user.athleteProfile.id;
  };
  const json = data => Buffer.from(JSON.stringify(data));
  const respond = bytes => ({ get: async () => bytes });
  const stamp = new Date("2025-12-31T12:00:00Z");
  const originalFit = Buffer.from(randomUUID());
  const fitHash = sha(originalFit);

  try {
    const athleteId = await makeProfile("123");
    const anotherAthlete = await makeProfile("456");
    const jobFor = (dataset, subject) => ({ athleteId_dataset_subject: { athleteId, dataset, subject } });
    const readJob = (dataset, subject) => db.garminJob.findUniqueOrThrow({ where: jobFor(dataset, subject) });
    const fixtures = new Map([
      ["heart:", ["2026-02-28", json({ calendarDate: "2026-02-28", userProfilePK: 123,
        heartRateValues: [[1772236800000, 77]], heartRateValueDescriptors: [
          { key: "timestamp", index: 0 }, { key: "heartrate", index: 1 },
        ] })]],
      ["heart:history", ["2026-01-01", json({ calendarDate: "2026-01-01", userProfilePK: 123,
        heartRateValues: [], heartRateValueDescriptors: [] })]],
      ["sleep:", ["2026-02-28", json({ id: null, calendarDate: null, sleepTimeSeconds: null,
        sleepNeed: { fixture: "current" }, nextSleepNeed: { fixture: "next" }, sleepAlignment: { fixture: "aligned" } })]],
      ["sleep:history", ["2026-01-01", json({ id: null, calendarDate: null, sleepTimeSeconds: null })]],
      ["hrv:history", ["2026-01-01", Buffer.alloc(0)]],
    ]);
    const continueAfterNoData = new Set(["sleep:history", "hrv:history"]);
    for (const [key, [day, bytes]] of fixtures) {
      const [dataset, subject] = key.split(":");
      const end = continueAfterNoData.has(key) ? shift(day, 1) : day;
      await db.garminJob.create({ data: { athleteId, dataset, subject, cursor: { day, end },
        dueAt: parked, lastError: "invalid_shape", attempts: 1, fence: 7 } });
      await db.garminArchive.create({ data: { athleteId, dataset, sourceKey: day, bytes,
        hash: sha(bytes.length ? canonicalJson(bytes) : bytes), fetchedAt: stamp,
        payload: bytes.length ? JSON.parse(bytes.toString()) : Prisma.DbNull } });
    }
    await db.garminJob.createMany({ data: [
      { athleteId: anotherAthlete, dataset: "heart", cursor: { day: "2026-01-01", end: "2026-01-01" },
        dueAt: parked, lastError: "invalid_shape" },
      { athleteId, dataset: "activity", cursor: { end: "2026-02-28", offset: 99 }, dueAt: parked, lastError: "invalid_shape" },
      { athleteId, dataset: "fitness", cursor: { day: "2026-01-01", end: "2026-01-01" }, dueAt: parked, lastError: "quota" },
    ] });
    const detail = await db.garminRecord.create({ data: {
      athleteId, dataset: "detail", sourceKey: "70", observedAt: stamp, sourceHash: fitHash, data: { fixture: "activity detail" },
    } });
    const oldRecord = await db.garminRecord.create({ data: {
      athleteId, dataset: "hrv", sourceKey: "2025-12-31", date: stamp, observedAt: stamp, sourceHash: fitHash,
      data: { hrvSummary: { lastNightAvg: 34 } },
    } });
    await db.garminFile.create({ data: { hash: fitHash, bytes: originalFit, length: originalFit.length } });
    const fitLink = await db.garminFileLink.create({ data: {
      athleteId, activityId: "70", hash: fitHash, parserVersion: "fixture", status: "decoded",
    } });

    assert.equal((await retryParseFailures(db, athleteId, { dryRun: true })).length, 5);
    assert.deepEqual((await readJob("heart", "history")).dueAt, parked);
    assert.equal((await retryParseFailures(db, athleteId)).length, 5);
    assert.equal((await retryParseFailures(db, athleteId)).length, 0);
    assert.deepEqual((await readJob("heart", "history")).cursor, { day: "2026-01-01", end: "2026-01-01" });
    assert.equal((await readJob("heart", "history")).fence, 8);
    assert.deepEqual((await readJob("activity", "")).dueAt, parked);
    assert.deepEqual((await readJob("fitness", "")).dueAt, parked);
    assert.equal((await retryParseFailures(db, anotherAthlete, { dryRun: true })).length, 1);

    const continued = new Set();
    for (let i = 0; i < fixtures.size + continueAfterNoData.size; i++) {
      const job = await claim(db, athleteId);
      const key = job.dataset + ":" + job.subject;
      const [day, bytes] = fixtures.get(key);
      const followUp = job.cursor.day !== day;
      if (followUp) {
        assert.ok(continueAfterNoData.has(key));
        assert.equal(job.cursor.day, shift(day, 1));
        continued.add(key);
      }
      const client = followUp ? { get: async () => { throw new GarminError("missing"); } } : respond(bytes);
      const result = await processJob(db, job, client, config);
      assert.equal(result.status, key === "heart:" ? "succeeded" : "no_data");
      assert.equal(result.error, null);
    }
    assert.deepEqual(continued, continueAfterNoData);
    assert.equal(await db.garminArchive.count({ where: { athleteId } }), 5);
    const emptyHrv = await db.garminArchive.findFirstOrThrow({ where: { athleteId, dataset: "hrv" } });
    assert.equal(emptyHrv.bytes.length, 0);
    assert.equal(emptyHrv.payload, null);
    const sleepArchive = await db.garminArchive.findFirstOrThrow({ where: { athleteId, dataset: "sleep", sourceKey: "2026-02-28" } });
    assert.equal(sleepArchive.payload.nextSleepNeed.fixture, "next");
    assert.deepEqual(Buffer.from(sleepArchive.bytes), fixtures.get("sleep:")[1]);
    assert.equal(await db.garminRecord.count({ where: { athleteId, dataset: "sleep" } }), 0);
    const metadataRow = await db.garminRecord.findUniqueOrThrow({ where: { athleteId_dataset_sourceKey: {
      athleteId, dataset: "sleep_metadata", sourceKey: "2026-02-28",
    } } });
    assert.equal(metadataRow.sourceHash, sleepArchive.hash);
    assert.deepEqual(metadataRow.data, { sleepNeed: { fixture: "current" }, nextSleepNeed: { fixture: "next" }, sleepAlignment: { fixture: "aligned" } });
    assert.equal(metadataRow.occurredAt, null);
    assert.equal(await db.garminRecord.count({ where: { athleteId, dataset: "sleep_metadata" } }), 1);
    assert.equal(await db.garminSample.count({ where: { athleteId, dataset: "sleep_metadata" } }), 0);
    assert.equal(await db.garminRecord.count({ where: { athleteId: anotherAthlete, dataset: "sleep_metadata" } }), 0);
    // Simulate the legacy gap in the disposable test DB only.
    await db.garminRecord.delete({ where: { athleteId_dataset_sourceKey: {
      athleteId, dataset: "sleep_metadata", sourceKey: "2026-02-28",
    } } });
    const before = await archiveCoverage(athleteId);
    assert.equal(before.complete, true);
    assert.equal(before.datasets.sleep.metadata_only, 1);
    assert.equal(before.datasets.sleep.missing_record_occurrences, 1);
    assert.equal(await reprocessSleepMetadata(db, athleteId, "2026-02-28"), "inserted");
    assert.equal(await reprocessSleepMetadata(db, athleteId, "2026-02-28"), "already_current");
    assert.equal(await reprocessSleepMetadata(db, anotherAthlete, "2026-02-28"), "no_archive");
    assert.equal(await reprocessSleepMetadata(db, athleteId, "2026-01-01"), "no_metadata");
    const after = await archiveCoverage(athleteId);
    assert.equal(after.complete, true);
    assert.equal(after.datasets.sleep.missing_record_occurrences ?? 0, 0);
    assert.equal(after.datasets.sleep.same_archive_hash_occurrences, 1);
    assert.equal(await db.garminRecord.count({ where: { athleteId, dataset: "heart" } }), 1);
    assert.equal(await db.garminSample.count({ where: { athleteId, dataset: "heart" } }), 1);

    await db.garminJob.update({ where: jobFor("hrv", "history"),
      data: { cursor: { day: "2026-03-01", end: "2026-03-03" }, dueAt: new Date() } });
    const broken = Buffer.from('{"fixture":');
    const badShape = json([{ fixture: "unknown" }]);
    const reading = day => json({ userProfilePk: 123, hrvSummary: { calendarDate: day, lastNightAvg: 61 } });
    for (const [day, bytes, code] of [
      ["2026-03-01", broken, "invalid_json"],
      ["2026-03-02", badShape, "invalid_shape"],
      ["2026-03-03", reading("2026-03-03"), null],
    ]) {
      const job = await claim(db, athleteId);
      assert.equal(job.subject, "history");
      const result = await processJob(db, job, respond(bytes), config, cursor => assert.equal(cursor.day, day));
      assert.equal(result.error, code);
      assert.equal(result.status, code ? "deferred" : "succeeded");
      if (code) {
        const repair = await readJob("hrv", "repair:" + day);
        assert.equal(repair.lastError, code);
        assert.deepEqual(repair.dueAt, parked);
        assert.equal(repair.cursor.end, day);
        const archive = await db.garminArchive.findUniqueOrThrow({
          where: { athleteId_dataset_sourceKey_hash: { athleteId, dataset: "hrv", sourceKey: day, hash: repair.cursor.failedHash } },
        });
        assert.deepEqual(Buffer.from(archive.bytes), bytes);
      }
    }
    const completed = await readJob("hrv", "history");
    assert.equal(completed.lastError, null);
    assert.deepEqual(completed.dueAt, parked);
    assert.equal((await retryParseFailures(db, athleteId)).length, 2);
    for (const [day, bytes, code] of [["2026-03-01", broken, "invalid_json"], ["2026-03-02", reading("2026-03-02"), null]]) {
      const job = await claim(db, athleteId);
      assert.equal(job.subject, "repair:" + day);
      assert.equal((await processJob(db, job, respond(bytes), config)).error, code);
      assert.deepEqual((await readJob("hrv", job.subject)).dueAt, parked);
    }
    assert.deepEqual(await readJob("hrv", "history"), completed);
    assert.equal((await retryParseFailures(db, athleteId, { dryRun: true })).length, 1);
    assert.equal(await db.garminArchive.count({ where: { athleteId, dataset: "hrv", sourceKey: "2026-03-01" } }), 1);
    assert.equal(await db.garminRecord.count({ where: { athleteId, dataset: "hrv" } }), 3);
    for (const stored of [detail, oldRecord]) {
      const { dataset, sourceKey } = stored;
      assert.deepEqual(await db.garminRecord.findUnique({
        where: { athleteId_dataset_sourceKey: { athleteId, dataset, sourceKey } },
      }), stored);
    }
    const storedFit = await db.garminFileLink.findFirstOrThrow({ where: { athleteId, hash: fitHash }, include: { file: true } });
    assert.equal(storedFit.fetchedAt.toISOString(), fitLink.fetchedAt.toISOString());
    assert.deepEqual(Buffer.from(storedFit.file.bytes), originalFit);
  } finally {
    for (const user of profiles) {
      await db.garminConnection.delete({ where: { athleteId: user.athleteProfile.id } });
      await db.athleteProfile.delete({ where: { id: user.athleteProfile.id } });
      await db.user.delete({ where: { id: user.id } });
    }
    await db.garminFile.deleteMany({ where: { hash: fitHash } });
    await db.$disconnect();
  }
});

test("Garmin auth, account and storage errors retain the exact cursor", async () => {
  assert.equal(new URL(process.env.DATABASE_URL ?? "").pathname, "/athlete_os_test");
  const db = new PrismaClient();
  const user = await db.user.create({ data: {
    email: randomUUID() + "@example.invalid", displayName: "Synthetic athlete", role: "ATHLETE",
    passwordHash: "fixture-no-login", athleteProfile: { create: { garminConnection: { create: { providerId: "123" } } } },
  }, include: { athleteProfile: true } });
  const athleteId = user.athleteProfile.id;
  const config = { today: "2026-01-02", historyStart: "2026-01-01", overlap: 7, interval: 60, profileId: "123" };
  const cursor = { day: "2026-01-01", end: "2026-01-02" };
  try {
    for (const dataset of ["health", "heart", "sleep"]) {
      await db.garminJob.create({ data: { athleteId, dataset, subject: "history", cursor, dueAt: new Date(0) } });
    }
    const malformedOtherAccount = Buffer.from('{"userProfilePK":456,"calendarDate":false}');
    const sleeps = Buffer.from('{"id":21,"userProfilePK":123,"calendarDate":"2026-01-01","sleepTimeSeconds":3600}');
    const failingDb = db.$extends({ query: { garminRecord: {
      create() { throw new Prisma.PrismaClientKnownRequestError("Synthetic private error", { code: "P1001", clientVersion: "fixture" }); },
    } } });
    const cases = [
      [db, { get: async () => { throw new GarminError("unauthorized"); } }, "unauthorized"],
      [db, { get: async () => malformedOtherAccount }, "account_mismatch"],
      [failingDb, { get: async () => sleeps }, "database_failure"],
    ];
    for (const [storage, client, code] of cases) {
      const job = await claim(db, athleteId);
      const result = await processJob(storage, job, client, config);
      assert.deepEqual(result, { error: code, status: "failed" });
      const stored = await db.garminJob.findFirstOrThrow({ where: { athleteId, dataset: job.dataset } });
      assert.deepEqual(stored.cursor, cursor);
      assert.equal(stored.lastError, code);
    }
    assert.equal(await db.garminJob.count({ where: { athleteId, subject: { startsWith: "repair:" } } }), 0);
    assert.equal(await db.garminArchive.count({ where: { athleteId, dataset: "heart" } }), 0);
    assert.equal(await db.garminArchive.count({ where: { athleteId, dataset: "sleep" } }), 1);
  } finally {
    await db.garminConnection.delete({ where: { athleteId } });
    await db.athleteProfile.delete({ where: { id: athleteId } });
    await db.user.delete({ where: { id: user.id } });
    await db.$disconnect();
  }
});
