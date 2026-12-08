import test from "node:test";
import assert from "node:assert/strict";
import { Encoder, Profile } from "@garmin/fitsdk";
import { zipSync } from "fflate";
import { GarminClient } from "../src/features/garmin/client.mjs";
import { canonicalJson, decodeFit, decodeJson, extractFit, group, normalize, normalizeSleepMetadata, requestFor, sampleRows, shift, sportGroups } from "../src/features/garmin/adapters.mjs";
import { aggregate, health } from "../src/features/garmin/metrics.ts";

const token = sign => "fixture." + Buffer.from(JSON.stringify({ exp: Date.now() / 1000 + 300 })).toString("base64url") + "." + sign;
test("official JWT exchange, shared token renewal and retry-after", async () => {
  let exchanges = 0, requests = 0;
  const client = new GarminClient("synthetic-key", async (url, init) => {
    assert.equal(new URL(url).origin, "https://personal.connectapi.garmin.com");
    assert.equal(init.redirect, "error");
    if (init.method === "POST") {
      assert.match(url, /personalapitoken-service\/personal-api\/personal-api-key\/token$/);
      assert.equal(init.headers.Authorization, "ApiKey synthetic-key");
      return new Response(token(++exchanges));
    }
    requests++;
    if (init.headers.Authorization.endsWith(".1")) return new Response("sensitive value", { status: 401 });
    if (url.endsWith("/quota")) return new Response("sensitive value", { status: 429, headers: { "Retry-After": "30" } });
    return new Response("{}");
  });
  await Promise.all([client.get("/fixture"), client.get("/fixture")]);
  assert.equal(exchanges, 2);
  assert.equal(requests, 4);
  await assert.rejects(client.get("/quota"), error => error.message === "quota" && +error.retryAt > Date.now() + 20_000);
});
test("authentication, upstream and timeout errors stay redacted", async () => {
  const cases = [
    [async () => new Response("private", { status: 403 }), "key_rejected"],
    [async () => new Response("private"), "token_contract"],
    [async () => { throw new DOMException("private", "TimeoutError"); }, "network"],
    [async (_url, init) => init.method === "POST" ? new Response(token("test")) : new Response("private", { status: 503 }), "upstream"],
  ];
  for (const [fetcher, code] of cases) await assert.rejects(new GarminClient("synthetic-key", fetcher).get("/test"), { message: code });
  let calls = 0;
  const denied = new GarminClient("synthetic-key", async (_url, init) => {
    calls++;
    return init.method === "POST" ? new Response(token(String(calls))) : new Response(null, { status: 401 });
  });
  await assert.rejects(denied.get("/test"), { message: "unauthorized" });
  assert.equal(calls, 4);
});
test("canonical revisions ignore key order and number spelling but preserve large identities and high precision", () => {
  const first = Buffer.from('{"id":9007199254740993,"foo":{"x":1.00,"y":[null,0]}}');
  const second = Buffer.from('{"foo":{"y":[null,-0],"x":1e0},"id":9007199254740993}');
  assert.equal(canonicalJson(first), canonicalJson(second));
  assert.equal(decodeJson(first).id, "9007199254740993");
  assert.notEqual(canonicalJson(first), canonicalJson(Buffer.from(first.toString().replace("993", "994"))));
  assert.notEqual(canonicalJson(Buffer.from("0.10000000000000001")), canonicalJson(Buffer.from("0.1")));
  assert.notEqual(canonicalJson(Buffer.from("9007199254740993")), canonicalJson(Buffer.from('"9007199254740993"')));
});
test("calendar dates, zero values, recorded VO₂ occurrences, sport groups and parent IDs", () => {
  const day = "2024-02-29";
  assert.equal(shift("2024-02-28", 1), day);
  assert.match(requestFor("activity", "", { offset: 99, end: day }), /start=99.*excludeChildren=false/);
  const sports = ["trail_running", "road_biking", "open_water", "triathlon", "strength_training",
    "golf", "snowboarding", "rowing", "apnea", "basketball", "pickleball", "motorsports"];
  assert.deepEqual(sports.map(type => group(type)), sportGroups.map(([key]) => key));
  assert.equal(group("future_custom"), "other");
  const [record] = normalize("activity", "", {}, [{
    activityId: "9007199254740993", parentId: 7, activityType: { typeKey: "future_custom" },
    startTimeLocal: "2024-02-29 01:00:00", startTimeGMT: "2024-02-28 16:00:00", calories: 0,
    newMetric: { unknown: [0, true] },
  }]);
  assert.equal(record.parentId, "7");
  assert.equal(record.calories, 0);
  assert.equal(record.distance, null);
  assert.equal(record.date.toISOString(), day + "T00:00:00.000Z");
  assert.equal(record.occurredAt.toISOString(), "2024-02-28T16:00:00.000Z");
  assert.deepEqual(record.data.newMetric, { unknown: [0,true] });
  assert.deepEqual(normalize("fitness", "", { day }, [{ generic: { calendarDate: "2024-02-26", vo2MaxValue: 48 } }])
    .map(row => row.sourceKey), ["generic:2024-02-26"]);
  assert.equal(aggregate(health.totalKilocalories, [0, 100, null]), 100);
  assert.equal(aggregate(health.restingHeartRate, [0, 60, null]), 30);
  assert.equal(aggregate(health.minHeartRate, [null, 44, 51]), 44);
  assert.equal(aggregate(health.maxHeartRate, [null, 44, 51]), 51);
  assert.equal(aggregate(health.totalSteps, [null]), null);
});
test("lossless samples preserve coincident timestamps and nulls; FIT uses official SDK", () => {
  assert.deepEqual(sampleRows("heart", { heartRateValueDescriptors: [
    { key: "heartrate", index: 0 }, { key: "timestamp", index: 1 },
  ], heartRateValues: [[0, 1709164800000], [null, 1709164800000]] }).map(({ ordinal, value }) => [ordinal, value]), [[0,0],[1,null]]);
  const encoder = new Encoder();
  const timestamp = new Date("2024-02-29T12:00:00Z");
  encoder.onMesg(Profile.MesgNum.FILE_ID, { type: "activity", manufacturer: "development", timeCreated: timestamp });
  encoder.onMesg(Profile.MesgNum.RECORD, { timestamp, heartRate: 123, positionLat: 100, positionLong: 1000 });
  encoder.onMesg(Profile.MesgNum.LAP, { messageIndex: 0, timestamp, totalTimerTime: 50 });
  const fit = encoder.close();
  const [original] = extractFit(zipSync({ "fixture.fit": fit }));
  assert.deepEqual(original.bytes, fit);
  assert.equal(decodeFit(fit).recordMesgs[0].heartRate, 123);
  assert.equal(decodeFit(fit).lapMesgs.length, 1);
  assert.throws(() => decodeFit(fit.slice(0, -1)));
});

test("daily heart rate accepts both Garmin date forms and keeps only actual measurements", () => {
  const day = "2024-02-29";
  const empty = { calendarDate: day, userProfilePK: 123, heartRateValues: [], heartRateValueDescriptors: [] };
  assert.deepEqual(normalize("heart", "history", { day }, empty), []);
  const [summary] = normalize("heart", "history", { day }, { ...empty, restingHeartRate: 54 });
  assert.equal(summary.data.restingHeartRate, 54);
  assert.deepEqual(sampleRows("heart", summary.data), []);
  for (const calendarDate of [day, { localDate: day }]) {
    const data = { ...empty, calendarDate, heartRateValues: [[1709164800000, 75], [1709164860000, null], [null, 90]],
      heartRateValueDescriptors: [{ key: "timestamp", index: 0 }, { key: "heartrate", index: 1 }] };
    const [record] = normalize("heart", "history", { day }, data);
    assert.equal(record.sourceKey, day);
    assert.equal(record.date.toISOString(), day + "T00:00:00.000Z");
    assert.deepEqual(record.data.calendarDate, calendarDate);
    assert.deepEqual(sampleRows("heart", record.data).map(sample => sample.value), [75, null]);
  }
  assert.throws(() => normalize("heart", "", { day }, { ...empty, calendarDate: "bad" }), { code: "invalid_shape" });
  assert.throws(() => normalize("heart", "", { day }, { ...empty, heartRateValues: [[1, 2]] }), { code: "invalid_shape" });
});

test("sleep metadata without a session stays separate from sleep measurements", () => {
  const day = "2024-02-29";
  const noSleep = { id: null, calendarDate: null, sleepTimeSeconds: null };
  const metadata = { sleepNeed: { fixture: "current" }, nextSleepNeed: { fixture: "next" }, sleepAlignment: { fixture: "aligned" } };
  for (const data of [noSleep, { calendarDate: null, sleepTimeSeconds: null }, { ...noSleep, ...metadata }, metadata]) {
    assert.deepEqual(normalize("sleep", "history", { day }, data), []);
  }
  assert.deepEqual(normalizeSleepMetadata({ day }, noSleep), []);
  assert.deepEqual(normalizeSleepMetadata({ day }, { ...noSleep, sleepNeed: {} }), []);
  const [metadataRow] = normalizeSleepMetadata({ day }, { ...noSleep, ...metadata });
  assert.equal(metadataRow.sourceKey, day);
  assert.equal(metadataRow.date.toISOString(), day + "T00:00:00.000Z");
  assert.deepEqual(metadataRow.data, metadata);
  assert.equal(metadataRow.occurredAt, undefined);
  assert.deepEqual(normalizeSleepMetadata({ day }, { id: 12, calendarDate: day, sleepTimeSeconds: 0, ...metadata }), []);
  assert.throws(() => normalizeSleepMetadata({}, metadata), { code: "invalid_shape" });
  assert.throws(() => normalize("sleep", "", { day }, { ...noSleep, sleepTimeSeconds: 100 }), { code: "invalid_shape" });
  const [session] = normalize("sleep", "", { day }, { id: 12, calendarDate: day, sleepTimeSeconds: 0 });
  assert.equal(session.sourceKey, "12");
  assert.equal(session.data.sleepTimeSeconds, 0);
});

test("provider transport enforces advertised and streamed byte ceilings and accepts original bytes", async () => {
  const token = "fixture." + Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 })).toString("base64url") + ".signature";
  const original = Uint8Array.of(3, 5, 8);
  let mode = "accepted";
  let canceled = false;
  const client = new GarminClient("fixture", async (_url, options) => {
    if (options.method === "POST") return new Response(token);
    if (mode === "accepted") return new Response(original);
    const body = new ReadableStream({
      pull(controller) { controller.enqueue(new Uint8Array(600_000)); },
      cancel() { canceled = true; },
    });
    return new Response(body, {
      headers: mode === "advertised" ? { "content-length": "1048577" } : {},
    });
  });
  assert.deepEqual(await client.get("/fixture", "health"), Buffer.from(original));
  for (mode of ["advertised", "streamed"]) {
    canceled = false;
    await assert.rejects(client.get("/fixture", "health"), { code: "response_size" });
    assert.equal(canceled, true);
  }
});

test("FIT ZIP expansion has an independent ceiling", () => {
  const zip = zipSync({ "fixture.fit": new Uint8Array(24 * 1024 * 1024 + 1) });
  assert.ok(zip.length < 1024 * 1024);
  assert.throws(() => extractFit(zip), { code: "fit_archive_size" });
});

import { expectedRecords } from "../scripts/provider-archive-coverage.mjs";
test("archive coverage separates metadata, empty responses, invalid shapes and measured sessions", () => {
  const day = "2024-02-29";
  assert.deepEqual(expectedRecords("sleep", day, { sleepNeed: { actual: 480 } }), { status: "metadata_only", rows: [{ dataset: "sleep_metadata", sourceKey: day }] });
  assert.deepEqual(expectedRecords("sleep", day, { id: 12, calendarDate: day, sleepTimeSeconds: 0 }), { status: "expected_records", rows: [{ dataset: "sleep", sourceKey: "12" }] });
  assert.equal(expectedRecords("sleep", day, { id: null, calendarDate: null, sleepTimeSeconds: null }).status, "no_normalized_record");
  assert.equal(expectedRecords("hrv", day, null).status, "null_payload");
  assert.equal(expectedRecords("activity", "fixture", { invalid: true }).status, "normalization_failed");
  assert.equal(expectedRecords("unknown", day, {}).status, "unknown_dataset");
});

import { shape, difference, normalizedRows, candidateStatus } from "../scripts/provider-archive-shape-collect.mjs";
import * as archiveAdapter from "../src/features/garmin/adapters.mjs";
test("archive shape comparison separates missing paths, nulls and type differences", () => {
  const d = difference(shape({ a: 1, b: [2] }), shape({ a: null }));
  assert.equal(d.missing.length, 2);
  assert.equal(d.null_only_in_actual.length, 1);
  assert.equal(d.missing_type.length, 1);
  assert.equal(normalizedRows(archiveAdapter, "sleep", "2024-02-29", {sleepNeed:{fixture:1}})[0].dataset, "sleep_metadata");
  assert.equal(candidateStatus(archiveAdapter, "2024-02-29", null, null, null, {enabled:false}, null), "connection_not_verified");
});
