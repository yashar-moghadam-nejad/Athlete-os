import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { hash } from "argon2";
import { asDate, today } from "../src/lib/dates.ts";

const origin = "http://localhost:3000";
assert.equal(new URL(process.env.DATABASE_URL).pathname, "/athlete_os_test");
const db = new PrismaClient();
const password = randomBytes(24).toString("hex");
const newPassword = randomBytes(24).toString("hex");
const run = randomUUID();
const passwordHash = await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 });
const userIds = [], profileIds = [];

function browser() {
  const jar = new Map();
  return async (path, body) => {
    const headers = { cookie: [...jar].map(pair => pair.join("=")).join("; "), ...(body ? { origin } : {}) };
    const response = await fetch(origin + path, { method: body ? "POST" : "GET", headers, body, redirect: "manual", cache: "no-store" });
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(";")[0], index = pair.indexOf("=");
      if (/max-age=0(?:;|$)/i.test(cookie) || !pair.slice(index + 1)) jar.delete(pair.slice(0, index));
      else jar.set(pair.slice(0, index), pair.slice(index + 1));
    }
    return response;
  };
}

const destination = response => new URL(response.headers.get("location") ?? "/", origin);
async function login(request, identifier, secret = password) {
  const { csrfToken } = await (await request("/api/auth/csrf")).json();
  return destination(await request("/api/auth/callback/credentials", new URLSearchParams({
    csrfToken, identifier, password: secret, callbackUrl: origin + "/dashboard",
  })));
}
function action(html, marker) {
  const form = [...html.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/g)].find(([text]) => text.includes(marker))?.[0];
  const id = form?.match(/name="(\$ACTION_ID_[a-f0-9]+)"/)?.[1];
  assert.ok(id, "server action for " + marker);
  return id;
}
async function submit(request, path, id, fields) {
  const body = new FormData();
  body.set(id, "");
  for (const [key, value] of Object.entries(fields)) body.set(key, String(value));
  return destination(await request(path, body)).searchParams;
}
async function makeUser(role, prefix) {
  const user = await db.user.create({ data: {
    role, email: prefix + "_" + run + "@example.invalid", username: prefix + "-" + run,
    displayName: "Isolated " + prefix, passwordHash, mustChangePassword: false,
    ...(role === "ATHLETE" ? { athleteProfile: { create: {} } } : {}),
  }, include: { athleteProfile: true } });
  userIds.push(user.id);
  if (user.athleteProfile) profileIds.push(user.athleteProfile.id);
  return user;
}

try {
  const athlete = await makeUser("ATHLETE", "owner");
  const coach = await makeUser("COACH", "coach");
  const other = await makeUser("ATHLETE", "other");
  const viewerAccount = { username: "viewer-" + run, email: "viewer-" + run + "@example.invalid", displayName: "Isolated viewer", password };
  const provision = spawnSync(process.execPath, ["scripts/provision-viewer.mjs"], {
    input: JSON.stringify({ ...viewerAccount, username: viewerAccount.username.toUpperCase() }), encoding: "utf8",
  });
  assert.equal(provision.status, 0, "viewer provisioning");
  const viewer = await db.user.findUniqueOrThrow({ where: { username: viewerAccount.username } });
  userIds.push(viewer.id);
  assert.equal(viewer.role, "VIEWER");
  assert.equal(viewer.mustChangePassword, true);
  assert.equal(await db.viewerAssignment.count({ where: { viewerUserId: viewer.id } }), 0);

  const athleteId = athlete.athleteProfile.id, anotherAthleteId = other.athleteProfile.id;
  const now = today(), day = asDate(now), marker = "isolated-athlete-activity-" + run;
  const coachAssignment = await db.coachAssignment.create({ data: { athleteId, coachUserId: coach.id } });
  await db.garminConnection.createMany({ data: [athleteId, anotherAthleteId].map(id => ({ athleteId: id, validatedAt: new Date() })) });
  await db.garminJob.create({ data: { athleteId, dataset: "sleep", dueAt: new Date("2100-01-01") } });
  await db.garminRecord.createMany({ data: [
    { athleteId, dataset: "activity", sourceKey: "701", date: day, data: { activityName: marker, privateNote: "private-v3-marker" } },
    { athleteId, dataset: "sleep", sourceKey: "702", date: day, data: { sleepScores: { overall: { value: 83 } } } },
    { athleteId, dataset: "health", sourceKey: now, date: day, data: { totalKilocalories: 1771 } },
    { athleteId: anotherAthleteId, dataset: "activity", sourceKey: "703", date: day, data: { activityName: "other-v3-marker" } },
  ].map(row => ({ ...row, sourceHash: "f".repeat(64), observedAt: new Date() })) });
  const body = await db.bodyAnalysis.create({ data: { athleteId, testDate: day, device: "Test meter", values: { weight: 67 },
    createdBy: athlete.id, updatedBy: athlete.id } });
  const race = await db.race.create({ data: { athleteId, name: "Synthetic V3 competition", raceDate: day, raceType: "RUNNING",
    isPrimary: true, createdBy: athlete.id, updatedBy: athlete.id } });

  for (const account of [athlete, coach]) {
    const usernameBrowser = browser(), emailBrowser = browser();
    assert.equal((await login(usernameBrowser, " " + account.username.toUpperCase() + " ")).pathname, "/dashboard");
    assert.equal((await login(emailBrowser, account.email.toUpperCase())).pathname, "/dashboard");
    for (const request of [usernameBrowser, emailBrowser]) assert.equal((await (await request("/api/auth/session")).json()).user.id, account.id);
  }
  const bad = await login(browser(), athlete.username, "incorrect");
  const unknown = await login(browser(), athlete.email.replace("_", "x"));
  assert.equal(bad.pathname, "/login");
  assert.equal(bad.href, unknown.href);
  assert.equal((await login(browser(), athlete.email.replace("owner", "%"))).href, bad.href);

  // Share links preserve the exact activity through the actual login form, not just Auth.js API login.
  const sharePath = "/share/activity/" + athleteId + "/701";
  const sharedBrowser = browser();
  const entry = await sharedBrowser(sharePath);
  assert.equal(entry.status, 307);
  const loginDestination = destination(entry);
  assert.equal(loginDestination.pathname, "/login");
  assert.equal(loginDestination.searchParams.get("returnTo"), sharePath);
  assert.doesNotMatch(await entry.text(), new RegExp(marker));
  const loginPath = loginDestination.pathname + loginDestination.search;
  const loginHtml = await (await sharedBrowser(loginPath)).text();
  const loginId = action(loginHtml, 'name="identifier"');
  assert.match(loginHtml, /name="returnTo"/);
  const sharedLogin = async (request, id, secret, target = sharePath) => {
    const body = new FormData();
    body.set(id, "");
    for (const [key, value] of Object.entries({ identifier: coach.username, password: secret, returnTo: target })) body.set(key, value);
    return destination(await request("/login", body));
  };
  const failed = await sharedLogin(sharedBrowser, loginId, "incorrect");
  assert.equal(failed.pathname, "/login");
  assert.equal(failed.searchParams.get("returnTo"), sharePath);
  assert.equal(failed.searchParams.get("error"), "invalid");
  const retryId = action(await (await sharedBrowser(failed.pathname + failed.search)).text(), 'name="identifier"');
  assert.equal((await sharedLogin(sharedBrowser, retryId, password)).pathname, sharePath);
  assert.equal((await sharedBrowser(sharePath)).status, 404, "link does not grant coach access");
  await db.coachAssignment.update({ where: { id: coachAssignment.id }, data: { shareActivities: true } });
  assert.equal(destination(await sharedBrowser(sharePath)).pathname, "/activities/701");
  const sharedActivity = await sharedBrowser("/activities/701");
  assert.equal(sharedActivity.status, 200);
  assert.match(await sharedActivity.text(), new RegExp(marker));
  assert.equal((await sharedBrowser("/share/activity/" + anotherAthleteId + "/703")).status, 404);
  assert.equal(destination(await sharedBrowser("/login?returnTo=" + encodeURIComponent(sharePath))).pathname, sharePath);
  const malicious = browser();
  const maliciousPage = await (await malicious("/login?returnTo=" + encodeURIComponent("//example.invalid"))).text();
  assert.doesNotMatch(maliciousPage, /name="returnTo"/);
  const maliciousId = action(maliciousPage, 'name="identifier"');
  assert.equal((await sharedLogin(malicious, maliciousId, password, "//example.invalid")).pathname, "/dashboard");
  await db.coachAssignment.update({ where: { id: coachAssignment.id }, data: { shareActivities: false } });
  assert.equal((await sharedBrowser(sharePath)).status, 404, "revocation takes effect on existing links");

  const ownerRequest = browser(), viewerRequest = browser();
  await login(ownerRequest, athlete.username);
  const ownerActivity = await ownerRequest("/activities/701");
  assert.match(await ownerActivity.text(), /اشتراک‌گذاری|کپی لینک/);
  assert.equal(destination(await ownerRequest(sharePath)).pathname, "/activities/701");
  assert.equal((await login(viewerRequest, viewer.username.toUpperCase())).pathname, "/dashboard");
  assert.equal(destination(await viewerRequest("/dashboard")).pathname, "/change-password");
  const forcedChange = destination(await viewerRequest(sharePath));
  assert.equal(forcedChange.pathname, "/change-password");
  assert.equal(forcedChange.searchParams.get("returnTo"), sharePath);
  const pwPage = await (await viewerRequest(forcedChange.pathname + forcedChange.search)).text();
  const passwordForm = new FormData();
  passwordForm.set(action(pwPage, 'name="current"'), "");
  for (const [key, value] of Object.entries({ current: password, password: newPassword, confirm: newPassword })) passwordForm.set(key, value);
  passwordForm.set("returnTo", sharePath);
  const afterChange = destination(await viewerRequest("/change-password", passwordForm));
  assert.equal(afterChange.pathname, "/login");
  assert.equal(afterChange.searchParams.get("returnTo"), sharePath);
  assert.equal((await login(viewerRequest, viewer.email.toUpperCase(), newPassword)).pathname, "/dashboard");

  const settings = await (await ownerRequest("/settings")).text();
  const viewerAction = action(settings, 'name="operation" value="assign"');
  const profileAction = action(settings, 'name="previousName"');
  const coachAction = action(settings, 'name="operation" value="revoke"');
  const syncAction = action(settings, "ادامه دریافت تاریخچه");
  const raceAction = action(await (await ownerRequest("/races")).text(), 'name="operation" value="create"');
  const bodyDelete = action(await (await ownerRequest("/body?tab=history")).text(), 'name="operation" value="delete"');
  const viewerSettings = await (await viewerRequest("/settings")).text();
  assert.match(viewerSettings, /تغییر رمز|خروج از حساب/);
  assert.doesNotMatch(viewerSettings, /مدیریت دسترسی|ذخیره نام|اتصال Garmin Connect/);
  for (const path of ["/activities", "/health", "/performance", "/body", "/races"]) {
    assert.ok([404, 307].includes((await viewerRequest(path)).status), path);
  }

  assert.equal((await submit(viewerRequest, "/settings", viewerAction, { operation: "assign", username: viewer.username })).get("access"), "denied");
  assert.equal((await submit(ownerRequest, "/settings", viewerAction, { operation: "assign", username: viewer.username })).get("result"), "ok");
  assert.equal((await viewerRequest("/activities")).status, 404);
  assert.equal((await viewerRequest("/health")).status, 404);
  const grant = (request, operation, version, fields = {}) => submit(request, "/settings", viewerAction, {
    operation, viewerUserId: viewer.id, version, ...fields,
  });
  const partial = { shareActivities: "on", shareRecovery: "on" };
  const concurrent = await Promise.all([grant(ownerRequest, "update", 0, partial), grant(ownerRequest, "update", 0, partial)]);
  assert.deepEqual(concurrent.map(response => response.get("result")).sort(), ["conflict", "ok"]);
  const dashboard = await viewerRequest("/dashboard");
  assert.match(dashboard.headers.get("cache-control"), /no-store/);
  assert.match(await dashboard.text(), new RegExp(marker));
  assert.equal((await viewerRequest("/health")).status, 200);
  assert.equal((await viewerRequest("/health/sleep")).status, 200);
  assert.equal((await viewerRequest("/health/energy")).status, 404);
  assert.equal((await viewerRequest("/garmin/health")).status, 404);
  assert.equal((await viewerRequest("/activities/703?athleteId=" + anotherAthleteId)).status, 404);
  assert.equal(destination(await viewerRequest(sharePath)).pathname, "/activities/701");
  const raw = await viewerRequest("/activities/701?tab=raw");
  assert.equal(raw.status, 200);
  assert.doesNotMatch(await raw.text(), /private-v3-marker|دریافت فایل اصلی FIT|مسیر GPS/);
  assert.equal((await viewerRequest("/garmin/activities/701/fit/" + "a".repeat(64))).status, 404);

  assert.equal((await grant(ownerRequest, "update", 1, { shareBody: "on", shareRaces: "on", shareHealth: "on" })).get("result"), "ok");
  assert.equal((await viewerRequest(sharePath)).status, 404);
  assert.equal((await viewerRequest("/activities")).status, 404);
  assert.equal((await viewerRequest("/health/sleep")).status, 404);
  assert.equal((await viewerRequest("/health/energy")).status, 200);
  const races = await (await viewerRequest("/races")).text();
  const bodyPage = await (await viewerRequest("/body?tab=new")).text();
  assert.match(races, /Synthetic V3 competition/);
  assert.doesNotMatch(races, /name="operation"/);
  assert.match(bodyPage, /Test meter/);
  assert.doesNotMatch(bodyPage, /name="operation"/);

  assert.equal((await submit(viewerRequest, "/races", raceAction, { operation: "delete", id: race.id, version: 0, confirmed: "yes" })).get("access"), "denied");
  assert.equal((await submit(viewerRequest, "/body", bodyDelete, { operation: "delete", id: body.id, version: 0, confirmed: "yes" })).get("access"), "denied");
  assert.equal((await submit(viewerRequest, "/settings", profileAction, { previousName: viewer.displayName, displayName: "Changed" })).get("access"), "denied");
  assert.equal((await submit(viewerRequest, "/settings", coachAction, { operation: "revoke", coachId: coach.id, previousCoach: coach.id })).get("access"), "denied");
  await submit(viewerRequest, "/settings", syncAction, { operation: "sync" });
  assert.equal((await db.garminJob.findFirstOrThrow({ where: { athleteId } })).dueAt.getUTCFullYear(), 2100);
  assert.equal(await db.race.count({ where: { id: race.id } }), 1);
  assert.equal(await db.bodyAnalysis.count({ where: { id: body.id } }), 1);

  const otherRequest = browser();
  await login(otherRequest, other.username);
  assert.equal((await grant(otherRequest, "revoke", 2)).get("result"), "conflict");
  assert.equal((await grant(ownerRequest, "revoke", 2)).get("result"), "ok");
  assert.equal((await grant(ownerRequest, "update", 2, partial)).get("result"), "conflict");
  assert.equal((await viewerRequest("/health/energy")).status, 404);
  assert.equal(destination(await viewerRequest("/body")).searchParams.get("access"), "denied");
  assert.equal((await viewerRequest("/settings")).status, 200);
  assert.equal((await grant(ownerRequest, "restore", 3)).get("result"), "ok");
  assert.equal((await viewerRequest("/health")).status, 404);
  assert.equal(destination(await viewerRequest("/races")).searchParams.get("access"), "denied");

  console.log("Viewer and identifier HTTP regressions passed, including revocation, stale grants and direct denied mutations.");
} finally {
  await db.viewerAssignment.deleteMany({ where: { viewerUserId: { in: userIds } } });
  await db.coachAssignment.deleteMany({ where: { coachUserId: { in: userIds } } });
  const scope = { athleteId: { in: profileIds } };
  await db.garminConnection.deleteMany({ where: scope });
  await db.garminRecord.deleteMany({ where: scope });
  await db.bodyAnalysis.deleteMany({ where: scope });
  await db.race.deleteMany({ where: scope });
  await db.athleteProfile.deleteMany({ where: { id: { in: profileIds } } });
  await db.user.deleteMany({ where: { id: { in: userIds } } });
  await db.$disconnect();
}
