import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { hash } from "argon2";
import { asDate, today } from "../src/lib/dates.ts";
import { sha } from "../src/features/garmin/adapters.mjs";

assert.equal(new URL(process.env.DATABASE_URL ?? "").pathname, "/athlete_os_test");
const db = new PrismaClient();
const origin = "http://localhost:3000";
const secret = randomBytes(24).toString("hex");
const passwordHash = await hash(secret);
const uniqueEmail = prefix => prefix + randomUUID() + "@example.invalid";
function browser() {
  const jar = new Map();
  return async (path, options = {}) => {
    const headers = new Headers(options.headers);
    if (jar.size) headers.set("cookie", [...jar].map(([key, value]) => key + "=" + value).join("; "));
    if (options.method === "POST") headers.set("origin", origin);
    const response = await fetch(origin + path, { ...options, headers, redirect: "manual", cache: "no-store" });
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(";")[0], index = pair.indexOf("=");
      if (/max-age=0(?:;|$)/i.test(cookie) || !pair.slice(index + 1)) jar.delete(pair.slice(0, index));
      else jar.set(pair.slice(0, index), pair.slice(index + 1));
    }
    return response;
  };
}
async function signIn(request, email) {
  const token = (await (await request("/api/auth/csrf")).json()).csrfToken;
  const response = await request("/api/auth/callback/credentials", {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ csrfToken: token, email, password: secret, callbackUrl: origin + "/dashboard" }),
  });
  assert.equal(new URL(response.headers.get("location"), origin).pathname, "/dashboard");
}
const athlete = await db.user.create({ data: {
  email: uniqueEmail("garmin-athlete"), displayName: "Synthetic athlete", passwordHash,
  role: "ATHLETE", mustChangePassword: false, athleteProfile: { create: {} },
}, include: { athleteProfile: true } });
const coach = await db.user.create({ data: {
  email: uniqueEmail("garmin-coach"), displayName: "Synthetic coach", passwordHash, role: "COACH", mustChangePassword: false,
} });
const thief = await db.user.create({ data: {
  email: uniqueEmail("garmin-another"), displayName: "Second synthetic athlete", passwordHash,
  role: "ATHLETE", mustChangePassword: false, athleteProfile: { create: {} },
}, include: { athleteProfile: true } });
const athleteId = athlete.athleteProfile.id;
const bytes = Buffer.concat([Buffer.from("synthetic"), randomBytes(24)]);
const checksum = sha(bytes);
const assignment = await db.coachAssignment.create({ data: { athleteId, coachUserId: coach.id } });
try {
  const now = today(), day = asDate(now);
  await db.garminConnection.create({ data: { athleteId, validatedAt: new Date() } });
  const seed = { athleteId, date: day, observedAt: new Date(), sourceHash: checksum };
  await db.garminRecord.createMany({ data: [
    { ...seed, sourceKey: now, dataset: "health", data: { calendarDate: now, totalSteps: 0, totalKilocalories: 1777 } },
    { ...seed, sourceKey: "65", dataset: "sleep", data: { id: 65, calendarDate: now, sleepScores: { overall: { value: 85 } } } },
    { ...seed, sourceKey: now, dataset: "hrv", data: { hrvSummary: { calendarDate: now, lastNightAvg: 54 } } },
    { ...seed, sourceKey: "generic:" + now, dataset: "fitness", data: { calendarDate: now, vo2MaxValue: 45 } },
    { ...seed, sourceKey: "67", dataset: "detail", data: { activityName: "Synthetic future activity", summaryDTO: { lactateThresholdHeartRate: 165 } } },
    { ...seed, sourceKey: "67", dataset: "activity", duration: 500, typeKey: "unseen_future_sport", groupKey: "other",
      data: { activityName: "Synthetic future activity", customMetric: { privateNote: "private-fixture-marker" } } },
    { ...seed, sourceKey: "68", dataset: "activity", duration: 75, groupKey: "running", parentId: "67",
      data: { activityName: "Synthetic child" } },
  ] });
  await db.garminFile.create({ data: { hash: checksum, bytes, length: bytes.length } });
  await db.garminFileLink.create({ data: { athleteId, activityId: "67", hash: checksum, parserVersion: "fixture", status: "decode_failed" } });
  await db.garminJob.create({ data: { athleteId, dataset: "health", dueAt: new Date("2100-01-01") } });
  const anon = browser(), own = browser(), assigned = browser(), other = browser();
  const fit = "/garmin/activities/67/fit/" + checksum;
  assert.equal((await anon(fit)).status, 401);
  assert.match((await anon("/garmin/health")).headers.get("location"), /\/login$/);
  await signIn(own, athlete.email);
  await signIn(assigned, coach.email);
  await signIn(other, thief.email);
  for (const [path, text] of [
    ["/dashboard", "نمای کلی گارمین"], ["/garmin/health", "کل کالری مصرفی"],
    ["/garmin/recovery", "امتیاز خواب"], ["/garmin/recovery?tab=hrv", "میانگین هفت‌روزه HRV"],
    ["/garmin/fitness", "ضربان آستانه لاکتات"], ["/garmin/activities?group=other", "Synthetic future activity"],
    ["/garmin/activities/67?tab=raw&q=privateNote", "private-fixture-marker"], ["/settings", "اتصال Garmin Connect"],
  ]) {
    const response = await own(path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get("cache-control"), /no-store/);
    const html = await response.text();
    assert.match(html, /dir="rtl"/);
    assert.ok(html.includes(text), path);
  }
  const actionResponse = await own("/settings");
  const settings = await actionResponse.text();
  const form = [...settings.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/g)].find(match => match[0].includes("ادامه دریافت تاریخچه"));
  const action = form?.[0].match(/name="(\$ACTION_ID_[a-f0-9]+)"/)?.[1];
  assert.ok(action);
  const submit = request => {
    const body = new FormData();
    body.set(action, "");
    body.set("operation", "sync");
    return request("/settings", { method: "POST", body });
  };
  await submit(assigned);
  assert.equal((await db.garminJob.findFirst({ where: { athleteId } })).dueAt.getUTCFullYear(), 2100);
  assert.match((await submit(own)).headers.get("location"), /garmin=queued$/);
  assert.ok((await db.garminJob.findFirst({ where: { athleteId } })).dueAt <= new Date());
  const file = await own(fit);
  assert.equal(file.status, 200);
  assert.match(file.headers.get("cache-control"), /private, no-store/);
  assert.deepEqual(Buffer.from(await file.arrayBuffer()), bytes);
  for (const browser of [assigned, other]) assert.equal((await browser(fit)).status, 404);
  assert.equal((await other("/garmin/activities/67?tab=raw")).status, 404);
  for (const path of ["/garmin/health", "/garmin/activities/67?tab=raw"]) {
    const blocked = await assigned(path);
    assert.equal(blocked.status, 404);
    assert.doesNotMatch(await blocked.text(), /private-fixture-marker|1777/);
  }
  assert.doesNotMatch(await (await assigned("/dashboard")).text(), /نمای کلی گارمین/);
  assert.doesNotMatch(await (await assigned("/settings")).text(), /اتصال Garmin Connect/);
  await db.coachAssignment.update({ where: { id: assignment.id }, data: { revokedAt: new Date() } });
  assert.equal((await assigned(fit)).status, 404);
  assert.equal((await own("/training")).status, 404);
  if (process.env.GARMIN_PLAYWRIGHT_MODULE && process.env.GARMIN_CHROMIUM_PATH) {
    const { chromium } = await import(process.env.GARMIN_PLAYWRIGHT_MODULE);
    const browserTest = await chromium.launch({ executablePath: process.env.GARMIN_CHROMIUM_PATH, args: ["--no-sandbox"] });
    try {
      const page = await browserTest.newPage({ viewport: { width: 360, height: 800 }, isMobile: true });
      const csrf = await page.request.get(origin + "/api/auth/csrf").then(response => response.json());
      const login = await page.request.post(origin + "/api/auth/callback/credentials", {
        form: { csrfToken: csrf.csrfToken, email: athlete.email, password: secret, callbackUrl: origin + "/dashboard" },
        maxRedirects: 0,
      });
      assert.equal(login.status(), 302);
      for (const width of [320, 360, 768, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        for (const path of ["/dashboard","/garmin/health?range=week","/garmin/recovery",
          "/garmin/recovery?tab=hrv","/garmin/fitness","/garmin/activities","/garmin/activities/67?tab=raw","/settings"]) {
          await page.goto(origin + path);
          await page.locator("h1").first().waitFor();
          const layout = await page.evaluate(() => ({
            page: document.documentElement.scrollWidth,
            viewport: document.documentElement.clientWidth,
            direction: document.documentElement.dir,
            mobileNavCount: document.querySelectorAll(".mobile-nav a").length,
          }));
          assert.equal(layout.direction, "rtl");
          assert.ok(layout.page <= layout.viewport + 1, path + " overflow at " + width + " width: " + JSON.stringify(layout));
          if (width < 760) assert.equal(layout.mobileNavCount, 5);
        }
      }
      console.log("Chromium layout smoke passed across eight routes at 320, 360, 768 and 1440 CSS pixels.");
    } finally { await browserTest.close(); }
  }
  console.log("Garmin HTTP smoke passed for athlete, coach, revoked coach, unauthenticated and cross-athlete access.");
} finally {
  await db.garminConnection.delete({ where: { athleteId } });
  await db.garminFile.deleteMany({ where: { hash: checksum } });
  await db.coachAssignment.delete({ where: { id: assignment.id } });
  await db.athleteProfile.deleteMany({ where: { userId: { in: [athlete.id, thief.id] } } });
  await db.user.deleteMany({ where: { id: { in: [athlete.id, coach.id, thief.id] } } });
  await db.$disconnect();
}
