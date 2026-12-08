import { verifyV3Browser } from "./v3-browser.mjs";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { hash } from "argon2";
import { asDate, today, plus } from "../src/lib/dates.ts";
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
let screenshotViewer;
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
    { ...seed, sourceKey: "cycling:" + now, dataset: "fitness", data: { calendarDate: now, vo2MaxValue: 43 } },
    { ...seed, sourceKey: "67", dataset: "detail", data: { activityName: "Synthetic future activity", summaryDTO: { lactateThresholdHeartRate: 165 } } },
    { ...seed, sourceKey: "67", dataset: "activity", duration: 500, typeKey: "unseen_future_sport", groupKey: "other",
      data: { activityName: "Synthetic future activity", customMetric: { privateNote: "private-fixture-marker" } } },
    { ...seed, sourceKey: "68", dataset: "activity", duration: 75, groupKey: "running", parentId: "67",
      data: { activityName: "Synthetic child" } },
  ] });
  await db.garminRecord.createMany({ data: Array.from({length: 25}, (_,i) => ({...seed, dataset:"activity", sourceKey:String(1000+i), date:asDate(plus(now,-70-i)), occurredAt:asDate(plus(now,-70-i)), groupKey:"running", data:{activityName:"Historical synthetic " + String(i).padStart(2,"0")}})) });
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
    ["/dashboard", "وضعیت امروز"], ["/garmin/health", "کل کالری مصرفی"],
    ["/garmin/recovery", "امتیاز خواب"], ["/garmin/recovery?tab=hrv", "HRV شب گذشته"],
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
  const firstHistory = await (await own("/activities")).text();
  assert.match(firstHistory, /Historical synthetic 00/);
  assert.match(firstHistory, /تمام تاریخچه/);
  assert.match(firstHistory, /صفحه بعد/);
  assert.match(await (await own("/activities?range=all&page=2")).text(), /Historical synthetic 24/);
  assert.doesNotMatch(await (await own("/activities?range=month")).text(), /Historical synthetic/);
  assert.doesNotMatch(firstHistory, /پوشش اطلاعات ذخیره‌شده/);
  // Exact Garmin types must never expand catalog descendants or count child sessions.
  const exactFixtures = [
    ["901", "running", "running", "Fixture Outdoor Exact"],
    ["902", "treadmill_running", "running", "Fixture Treadmill Exact"],
    ["903", "cycling", "cycling", "Fixture Road Exact"],
    ["904", "indoor_cycling", "cycling", "Fixture Indoor Exact"],
    ["905", "lap_swimming", "swimming", "Fixture Pool Exact"],
    ["906", "open_water_swimming", "swimming", "Fixture Open Water Exact"],
    ["907", "strength_training", "gym", "Fixture Strength Exact"],
    ["908", "yoga", "gym", "Fixture Yoga Exact"],
    ["909", "walking", "outdoor", "Fixture Walking Exact"],
    ["910", "hiking", "outdoor", "Fixture Hiking Exact"],
    ["911", "treadmill_running", "running", "Fixture Child Exact"],
  ];
  const recordedFields = {
    "901": {averageRunCadence: 171}, "902": {averageRunCadence: 165, averageHR: 154},
    "903": {averagePower: 183}, "904": {averageBikeCadence: 82},
    "905": {averageSWOLF: 42, poolLength: 25}, "906": {averageStrokeDistance: 1.4},
    "907": {totalSets: 12, totalReps: 90}, "908": {averageHR: 91},
    "909": {averageSpeed: 1.3}, "910": {elevationGain: 320},
  };
  await db.garminRecord.createMany({data:exactFixtures.map(([sourceKey,typeKey,groupKey,activityName])=>({
    ...seed,sourceKey,typeKey,groupKey,dataset:"activity",duration:600,distance:1000,data:{activityName,...recordedFields[sourceKey]},
    ...(sourceKey==="911"?{parentId:"901"}:{})
  }))});
  await db.garminRecord.createMany({data:[
    {...seed,dataset:"catalog",sourceKey:"running",date:null,data:{key:"running"}},
    {...seed,dataset:"catalog",sourceKey:"treadmill_running",date:null,data:{key:"treadmill_running",parent:"running"}}
  ]});
  await db.garminRecord.create({data:{...seed,dataset:"detail",sourceKey:"902",data:{summaryDTO:{averageRunCadence:null,averageHR:155}}}});
  const expectedSections = {
    "901":"دینامیک دویدن", "902":"دینامیک دویدن", "903":"توان و رکاب‌زدن", "904":"توان و رکاب‌زدن",
    "905":"شنا و حرکت دست یا پارو", "906":"شنا و حرکت دست یا پارو", "907":"ست‌ها و تکرارها",
    "908":"ضربان قلب و اثر تمرین", "909":"زمان، مسافت و سرعت", "910":"ارتفاع و عمق",
  };
  for (const [sourceKey,typeKey,,activityName] of exactFixtures.slice(0,-1)) {
    const response = await own("/activities?range=all&type="+typeKey);
    assert.equal(response.status,200);
    const html = await response.text();
    assert.ok(html.includes(activityName), typeKey);
    for (const [,otherType,,otherName] of exactFixtures) {
      if (otherType!==typeKey || otherName==="Fixture Child Exact") assert.ok(!html.includes(otherName), typeKey+" leaked "+otherName);
    }
    const detail = await own("/activities/"+sourceKey);
    assert.equal(detail.status,200);
    const detailHtml = await detail.text();
    assert.ok(detailHtml.includes(typeKey));
    assert.ok(detailHtml.includes(expectedSections[sourceKey]), sourceKey+" missing recorded section");
    if (sourceKey==="902") {
      assert.match(detailHtml,/کادنس متوسط دویدن/);
      assert.doesNotMatch(detailHtml,/ست‌ها و تکرارها/);
    }
    if (sourceKey==="908") assert.doesNotMatch(detailHtml,/ست‌ها و تکرارها/);
    assert.doesNotMatch(detailHtml,/سایر شاخص‌های ثبت‌شده/);
  }
  const unknown = await (await own("/activities?type=unseen_future_sport")).text();
  assert.match(unknown,/Synthetic future activity/);
  const missing = await (await own("/activities?type=__missing__")).text();
  assert.match(missing,/Historical synthetic 00/);
  assert.doesNotMatch(missing,/Synthetic future activity/);
  await db.garminRecord.deleteMany({where:{athleteId,OR:[
    {dataset:"activity",sourceKey:{in:exactFixtures.map(row=>row[0])}},
    {dataset:"detail",sourceKey:"902"},
    {dataset:"catalog",sourceKey:{in:["running","treadmill_running"]}}
  ]}});

  const actionResponse = await own("/settings");
  const settings = await actionResponse.text();
  assert.match(settings, /پوشش اطلاعات ذخیره‌شده/);
  assert.match(settings, /پوشش شاخص‌ها به تفکیک اندازه‌گیری/);
  assert.doesNotMatch(settings, /محاسبه پوشش در این نوبت ممکن نبود/);
  assert.match(settings, /FIT پردازش‌شده/);
  const form = [...settings.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/g)].find(match => match[0].includes("ادامه دریافت تاریخچه"));
  const action = form?.[0].match(/name="(\$ACTION_ID_[a-f0-9]+)"/)?.[1];
  assert.ok(action);
  const submit = (request, operation = "sync") => {
    const body = new FormData();
    body.set(action, "");
    body.set("operation", operation);
    return request("/settings", { method: "POST", body });
  };
  const otherAthleteId = thief.athleteProfile.id;
  assert.equal(await db.garminConnection.findUnique({ where: { athleteId: otherAthleteId } }), null);
  assert.match((await submit(other, "invalid-fixture-command")).headers.get("location"), /garmin=invalid$/);
  assert.equal(await db.garminConnection.findUnique({ where: { athleteId: otherAthleteId } }), null);
  assert.equal(await db.garminJob.count({ where: { athleteId: otherAthleteId } }), 0);
  const beforeInvalid = await db.garminJob.findMany({ where: { athleteId } });
  assert.match((await submit(own, "invalid-fixture-command")).headers.get("location"), /garmin=invalid$/);
  assert.deepEqual(await db.garminJob.findMany({ where: { athleteId } }), beforeInvalid);
  await submit(assigned);
  assert.equal((await db.garminJob.findFirst({ where: { athleteId } })).dueAt.getUTCFullYear(), 2100);
  assert.match((await submit(own)).headers.get("location"), /garmin=queued$/);
  assert.ok((await db.garminJob.findFirst({ where: { athleteId } })).dueAt <= new Date());
  const file = await own(fit);
  assert.equal(file.status, 200);
  assert.match(file.headers.get("cache-control"), /private, no-store/);
  assert.deepEqual(Buffer.from(await file.arrayBuffer()), bytes);
  assert.equal(await db.securityEvent.count({ where: { actorId: athlete.id, action: "fit_download" } }), 1);
  assert.equal(await db.securityEvent.count({ where: { actorId: athlete.id, action: "garmin_sync" } }), 1);
  for (const browser of [assigned, other]) assert.equal((await browser(fit)).status, 404);
  assert.equal((await other("/garmin/activities/67?tab=raw")).status, 404);
  for (const path of ["/garmin/health", "/garmin/activities/67?tab=raw"]) {
    const blocked = await assigned(path);
    assert.equal(blocked.status, 404);
    assert.doesNotMatch(await blocked.text(), /private-fixture-marker|1777/);
  }
  assert.doesNotMatch(await (await assigned("/dashboard")).text(), /نمای کلی گارمین/);
  assert.doesNotMatch(await (await assigned("/settings")).text(), /اتصال Garmin Connect/);
  // Explicit scoped sharing: owner action, stale edit detection, coach write denial and raw/FIT exclusion.
  const sharingForm = [...settings.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/g)].find(match=>match[0].includes('name="assignmentId"'));
  const sharingAction = sharingForm?.[0].match(/name="(\$ACTION_ID_[a-f0-9]+)"/)?.[1];
  assert.ok(sharingAction);
  async function share(request,version,fields={activities:"on",recovery:"on"}) {
    const body=new FormData();body.set(sharingAction,"");body.set("assignmentId",assignment.id);body.set("version",String(version));
    for(const [key,value] of Object.entries(fields))body.set(key,value);
    return request("/settings",{method:"POST",body});
  }
  await share(assigned,0);
  assert.equal((await db.coachAssignment.findUnique({where:{id:assignment.id}})).shareActivities,false);
  assert.match((await share(own,0)).headers.get("location"),/result=ok/);
  assert.match((await share(own,0)).headers.get("location"),/result=conflict/);
  for(const path of ["/activities","/performance","/recovery","/activities/67?tab=raw","/garmin/activities/67?tab=raw"]) {
    const response=await assigned(path);assert.equal(response.status,200,path);
    assert.doesNotMatch(await response.text(),/private-fixture-marker|دریافت فایل اصلی FIT|مسیر GPS/);
  }
  assert.equal((await assigned("/health")).status,200);
  assert.equal((await assigned("/health/sleep")).status,200);
  assert.equal((await assigned("/health/energy")).status,404);
  assert.equal((await assigned(fit)).status,404);
  await share(own,1,{});
  assert.equal((await assigned("/activities")).status,404);
  await share(own,2,{activities:"on"});
  await db.coachAssignment.update({ where: { id: assignment.id }, data: { revokedAt: new Date() } });
  assert.equal((await assigned("/activities")).status,404);
  assert.equal((await assigned(fit)).status, 404);
  assert.equal((await own("/training")).status, 404);
  if (process.env.GARMIN_PLAYWRIGHT_MODULE && process.env.GARMIN_CHROMIUM_PATH) {
    const richer=[];
    for(let i=1;i<=14;i++){
      const date=plus(now,-i),base={...seed,date:asDate(date),sourceKey:date};
      richer.push({...base,dataset:"health",data:{totalKilocalories:2300+i*10,activeKilocalories:600+i*10,bmrKilocalories:1700,totalSteps:8000+i*100,restingHeartRate:49+i%5,averageStressLevel:23+i%4,restStressDuration:20000,lowStressDuration:9000,mediumStressDuration:3000,highStressDuration:500,avgWakingRespirationValue:14}});
      richer.push({...base,dataset:"sleep",data:{sleepScores:{overall:{value:75+i%15}},sleepTimeSeconds:27000,deepSleepSeconds:4800,lightSleepSeconds:17000,remSleepSeconds:5200,awakeSleepSeconds:500,avgHeartRate:51,averageRespirationValue:14,averageSpO2Value:97}});
      richer.push({...base,dataset:"hrv",data:{hrvSummary:{lastNightAvg:48+i%10,weeklyAvg:53,status:"BALANCED",baseline:{balancedLow:42,balancedUpper:65}}}});
    }
    for(const [index,group] of ["running","cycling","swimming","gym"].entries()) richer.push({...seed,sourceKey:String(100+index),dataset:"activity",groupKey:group,typeKey:group,duration:3600,distance:group==="swimming"?1500:10000,date:asDate(now),occurredAt:new Date(),data:{activityName:["دویدن صبحگاهی","رکاب‌زدن هوازی","شنای استخر","تمرین قدرتی"][index],duration:3600,distance:group==="swimming"?1500:10000,averageSpeed:group==="swimming"?1:3.1,averageHR:142,averagePower:180,totalSets:12,totalReps:120,calories:450,averageSWOLF:42,trainingEffect:3.2,activityTrainingLoad:80,averageRunCadence:172,strideLength:112,normalizedPower:190}});
    await db.garminRecord.createMany({data:richer});
    await db.bodyAnalysis.createMany({data:[0,1].map(i=>({athleteId,testDate:asDate(plus(now,-i*30)),device:"Test BIA",values:{weight:74+i,pbf:15+i,smm:36,mbf:11+i,bmr:1750,height:180,age:30,gender:"Male",deviceUnit:"test-device",score:85,vfl:5},createdBy:athlete.id,updatedBy:athlete.id}))});
    await db.race.create({data:{athleteId,name:"مسابقه آزمایشی",raceType:"RUNNING",raceDate:asDate(plus(now,30)),isPrimary:true,targetFinishSeconds:5400,createdBy:athlete.id,updatedBy:athlete.id}});
    await db.garminFileLink.create({data:{athleteId,activityId:"100",hash:checksum,parserVersion:"fixture",status:"decoded"}});
    await db.garminRecord.create({data:{...seed,dataset:"fit",sourceKey:"100:"+checksum,data:{recordMesgs:Array.from({length:20},(_,i)=>({timestamp:new Date(+day+i*60000).toISOString(),heartRate:i===8?null:120+i,speed:3+i/100,cadence:85,altitude:400+i})),lapMesgs:[{totalTimerTime:300,totalDistance:1000,avgHeartRate:140}],setMesgs:[{repetitions:12,weight:20,duration:40,setType:"active"}]}}});
    const shotDir=process.env.REDESIGN_SCREENSHOTS;
    if(shotDir)await mkdir(shotDir,{recursive:true});

    const { chromium } = await import(process.env.GARMIN_PLAYWRIGHT_MODULE);
    const browserTest = await chromium.launch({ executablePath: process.env.GARMIN_CHROMIUM_PATH, args: ["--no-sandbox"] });
    try {
      if (process.env.V3_BROWSER_ONLY !== "true") {
        const page = await browserTest.newPage({ viewport: { width: 360, height: 800 }, isMobile: true });
        const csrf = await page.request.get(origin + "/api/auth/csrf").then(response => response.json());
        const login = await page.request.post(origin + "/api/auth/callback/credentials", {
          form: { csrfToken: csrf.csrfToken, email: athlete.email, password: secret, callbackUrl: origin + "/dashboard" },
          maxRedirects: 0,
        });
        assert.equal(login.status(), 302);
        const accessibilityFailures=[];
        for (const width of [320, 360, 390, 430, 768, 1024, 1440, 1920]) {
          await page.setViewportSize({ width, height: 800 });
          for (const path of ["/dashboard","/garmin/health?range=week","/garmin/recovery",
            "/garmin/recovery?tab=hrv","/garmin/fitness","/garmin/activities","/garmin/activities/67?tab=raw","/activities/100","/activities/101","/activities/102","/activities/103","/activities/100?tab=charts","/activities/100?tab=laps","/body","/body?tab=trends","/body?tab=compare","/body?tab=history","/body?tab=new","/races","/settings"]) {
            await page.goto(origin + path);
            await page.locator("h1").first().waitFor();
            const layout = await page.evaluate(() => ({
              page: document.documentElement.scrollWidth,
              viewport: document.documentElement.clientWidth,
              direction: document.documentElement.dir,
              mobileNavCount: document.querySelectorAll(".mobile-nav .nav-link").length,
            }));
            assert.equal(layout.direction, "rtl");
            assert.ok(layout.page <= layout.viewport + 1, path + " overflow at " + width + " width: " + JSON.stringify(layout));
            if (width < 760) assert.equal(layout.mobileNavCount, 5);
            assert.equal(await page.locator("h1").count(),1);
            assert.ok(await page.evaluate(()=>document.fonts.check("14px Vazirmatn")));
            if(shotDir && [390,1440].includes(width) && ["/dashboard","/garmin/recovery","/garmin/health?range=week","/activities/100","/body?tab=new"].includes(path)) await page.screenshot({path:shotDir+"/"+width+"-"+path.replace(/[^a-z0-9]/gi,"_")+".png",fullPage:true});
            if(process.env.REDESIGN_AXE && width===390){
              await page.addScriptTag({path:process.env.REDESIGN_AXE});
              const audit=await page.evaluate(async()=>{const result=await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]}});return result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}));});
              if(audit.length)accessibilityFailures.push({path,audit});
            }
          }
        }
        assert.deepEqual(accessibilityFailures,[],JSON.stringify(accessibilityFailures));
        await page.setViewportSize({width:390,height:844});
        await page.goto(origin+"/dashboard");
        await page.getByRole("link",{name:"بیشتر",exact:true}).click();
        await page.getByRole("heading",{name:"بیشتر",exact:true}).waitFor();
        await page.getByRole("link",{name:/مسابقات/}).click();
        await page.getByRole("heading",{name:"مسابقات",exact:true}).waitFor();
        await page.goto(origin+"/recovery?range=month&from="+now);
        const beforeUrl=new URL(page.url());
        await page.getByRole("link",{name:"تغییرپذیری ضربان (HRV)"}).click();
        assert.equal(new URL(page.url()).searchParams.get("range"),beforeUrl.searchParams.get("range"));
        await page.getByLabel("بررسی نقاط HRV شب گذشته").fill("2");
        assert.ok(await page.getByRole("status").first().textContent());
        console.log("Chromium RTL/layout passed at 320, 360, 390, 430, 768, 1024, 1440, 1920; navigation and chart interactions passed.");
      }
      if (process.env.V3_BROWSER_CHECKS === "true") {
        screenshotViewer = await db.user.create({ data: {
          username: "viewer-" + randomUUID(), email: uniqueEmail("garmin-viewer"),
          displayName: "Synthetic viewer", passwordHash, role: "VIEWER", mustChangePassword: false,
        } });
        await db.viewerAssignment.create({ data: { athleteId, viewerUserId: screenshotViewer.id } });
        const grantScreenshotAccess = () => db.viewerAssignment.update({ where: { viewerUserId: screenshotViewer.id }, data: {
          shareActivities: true, shareHealth: true, shareRecovery: true, shareRaces: true, shareBody: true,
        } });
        const profileDir = await mkdtemp(join(tmpdir(), "athlete-v3-chromium-"));
        const context = await chromium.launchPersistentContext(profileDir, {
          executablePath: process.env.GARMIN_CHROMIUM_PATH, args: ["--no-sandbox"],
          viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
        });
        try {
          const v3Page = context.pages()[0] ?? await context.newPage();
          const v3Csrf = await v3Page.request.get(origin + "/api/auth/csrf").then(response => response.json());
          const v3Login = await v3Page.request.post(origin + "/api/auth/callback/credentials", {
            form: { csrfToken: v3Csrf.csrfToken, identifier: athlete.username, password: secret, callbackUrl: origin + "/dashboard" },
            maxRedirects: 0,
          });
          assert.equal(v3Login.status(), 302);
          await verifyV3Browser({ page: v3Page, browser: browserTest, origin, viewer: screenshotViewer, grantScreenshotAccess, secret, now,
            screenshots: process.env.V3_SCREENSHOTS });
        } finally {
          await context.close();
          await rm(profileDir, { recursive: true, force: true });
        }
      }
    } finally { await browserTest.close(); }
  }
  console.log("Garmin HTTP smoke passed for athlete, coach, revoked coach, unauthenticated and cross-athlete access.");
} finally {
  if (screenshotViewer) {
    await db.viewerAssignment.deleteMany({ where: { viewerUserId: screenshotViewer.id } });
    await db.user.delete({ where: { id: screenshotViewer.id } });
  }
  await db.garminConnection.delete({ where: { athleteId } });
  await db.garminFile.deleteMany({ where: { hash: checksum } });
  await db.coachAssignment.delete({ where: { id: assignment.id } });
  await db.bodyAnalysis.deleteMany({where:{athleteId}});
  await db.race.deleteMany({where:{athleteId}});
  await db.athleteProfile.deleteMany({ where: { userId: { in: [athlete.id, thief.id] } } });
  await db.user.deleteMany({ where: { id: { in: [athlete.id, coach.id, thief.id] } } });
  await db.$disconnect();
}
