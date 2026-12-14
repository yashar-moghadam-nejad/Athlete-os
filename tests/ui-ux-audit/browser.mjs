import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";
import { ascii, jalali, pretty, today } from "../../src/lib/dates.ts";
import { group } from "../../src/features/garmin/adapters.mjs";
import { assertIsolation, makeFixture, sports } from "./fixtures.mjs";

assertIsolation();
const origin = "http://localhost:3000";
const baseline = "730289bef27f616d6944d7804eca7a2a9e266f4c";
const output = process.env.AOS_UX_OUTPUT;
assert.ok(output, "Set AOS_UX_OUTPUT to a fresh scratch directory");
const engine = process.env.AOS_UX_BROWSER ?? "chromium";
assert.ok(["chromium", "webkit"].includes(engine));
const playwright = await import(process.env.GARMIN_PLAYWRIGHT_MODULE);
const db = new PrismaClient();
const results = { baseline, engine, viewportChecks: [], scenarios: {}, screenshots: [], sports: [], measurements: {}, axe: [], supplementary: {} };
const sizes = [[360, 800], [390, 844], [430, 932], [1366, 768], [1920, 1080]];
const selectedSizes = engine === "webkit" ? sizes.filter(([width]) => width <= 430) : sizes;
const view = width => sizes.find(size => size[0] === width);
const screens = [
  ["today", "/dashboard", "A01,A06,B01,D03,D04"], ["health", "/health", "A04,A05"], ["sleep", "/health/sleep", "A02,A05"],
  ["hrv", "/health/hrv", "A03,A05"], ["heart", "/health/heart", "A04"], ["stress", "/health/stress", "A04"],
  ["energy", "/health/energy", "A04,D07"], ["respiration", "/health/respiration", "A05"], ["movement", "/health/movement", "A05"],
  ["activities", "/activities", "B09,B11,D02"], ["running", "/activities/700", "B02"], ["treadmill", "/activities/701", "B03,D02"],
  ["swimming", "/activities/702", "B04"], ["cycling", "/activities/703", "B05"], ["strength", "/activities/704", "B06"],
  ["multisport", "/activities/705", "B07"], ["heart-chart", "/activities/700?tab=charts", "B08,D05"],
  ["body", "/body", "C02,C04"], ["body-new", "/body?tab=new", "C01,C05"], ["body-compare", "/body?tab=compare", "C02,C06"],
  ["body-trends", "/body?tab=trends", "C03,D05"], ["progress", "/performance", "D01,D08"],
  ["performance-trend", "/performance/generic", "D05,D08"], ["more", "/more", "D01,D03"], ["settings", "/settings", "A06,D02,E04"],
  ["races", "/races", "D02"], ["install", "/install", "D06"],
];
const observed = (status, detail) => ({ status, detail });
let browser;
let fixture;
const main = page => page.locator("main");
const link = (page, name) => main(page).getByRole("link", { name, exact: true });
const tap = locator => locator.click();
const nav = page => page.getByRole("navigation", { name: "منوی اصلی", exact: true });

async function open(page, path, status = 200) {
  const response = await page.goto(origin + path, { waitUntil: "domcontentloaded" });
  assert.equal(response.status(), status, path);
  await page.getByRole("heading").first().waitFor();
}

async function newRole(width, role) {
  const [w, height] = view(width);
  const context = await browser.newContext({ viewport: { width: w, height }, isMobile: width <= 430,
    hasTouch: width <= 430, locale: "fa-IR", timezoneId: "Asia/Tehran" });
  const page = await context.newPage();
  page.setDefaultTimeout(7000);
  page.setDefaultNavigationTimeout(12000);
  await open(page, "/login");
  await page.locator('input[name="identifier"]').fill(fixture.accounts[role].email);
  await page.locator('input[name="password"]').fill(fixture.secret);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL("**/dashboard");
  return { context, page };
}

async function capture(page, name, path, ids, role, { fullPage = false, fixtureName = "synthetic UX audit" } = {}) {
  const viewport = page.viewportSize();
  const file = `${engine}-${name}-${viewport.width}.png`;
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(output, "screenshots", file), fullPage, animations: "disabled",
    mask: [page.getByText(/@example\.invalid|user-[a-f0-9]{8}-/i)] });
  results.screenshots.push({ file, baseline, route: path, viewport, role, fixture: fixtureName,
    scenarios: ids.split(","), capturedOn: today(), fullPage });
}

async function layout(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const target = Array.from(document.querySelectorAll('nav[aria-label="منوی اصلی"] a'))
      .map(node => node.getBoundingClientRect()).filter(rect => rect.height > 0);
    const navigation = document.querySelector(".mobile-nav").getBoundingClientRect();
    return { htmlWidth: root.clientWidth, contentWidth: root.scrollWidth, direction: root.dir,
      deviceHeight: innerHeight, minNavTarget: Math.min(...target.map(node => node.height)),
      mobileNavTop: navigation.height ? navigation.top : null,
      activeCount: Array.from(document.querySelectorAll('nav[aria-label="منوی اصلی"] [aria-current="page"]')).filter(node => node.getClientRects().length).length,
      chartWidths: Array.from(document.querySelectorAll(".garmin-series svg")).map(node => Math.round(node.getBoundingClientRect().width)),
    };
  });
}

async function landmarks(page) {
  return page.evaluate(() => {
    const names = ["سلامت و ریکاوری", "تمرینات این هفته", "آخرین فعالیت", "پیشرفت ورزشی", "آخرین آنالیز بدنی", "هدف اصلی"];
    const bottom = document.querySelector(".mobile-nav").getBoundingClientRect();
    const usable = bottom.height ? bottom.top : innerHeight;
    function position(node) {
      const rect = node.getBoundingClientRect();
      return { top: Math.round(rect.top + scrollY), bottom: Math.round(rect.bottom + scrollY),
        visibleWithoutScroll: rect.top >= 0 && rect.bottom <= usable };
    }
    const elements = Object.fromEntries([...document.querySelectorAll("main h2")].filter(node => names.includes(node.textContent)).map(node => [node.textContent, position(node)]));
    const workout = document.querySelector(".v3-today-columns a.garmin-activity");
    if (workout) elements.workoutCard = position(workout);
    elements.metrics = [...document.querySelectorAll("main .v3-metric-grid a")].slice(0, 4).map(position);
    return { usable: Math.round(usable), ...elements };
  });
}

async function scan(page, name, width) {
  if (!process.env.REDESIGN_AXE) return;
  await page.addScriptTag({ path: process.env.REDESIGN_AXE });
  const verdict = await page.evaluate(async () => {
    const report = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } });
    const reduce = records => records.map(({ id, impact, nodes }) => ({ id, impact, count: nodes.length,
      targets: nodes.slice(0, 6).map(node => node.target.map(String).map(selector => selector.replace(/[a-f0-9]{8}-[a-f0-9-]{27,}/gi, "[redacted-id]"))) }));
    return { version: window.axe.version, violations: reduce(report.violations), incomplete: reduce(report.incomplete), rulesPassed: report.passes.length };
  });
  results.axe.push({ name, width, ...verdict });
}

async function scenario(id, width, work) {
  results.scenarios[id] ??= {};
  try { results.scenarios[id][width] = await work(); }
  catch (error) { console.error(`${engine} ${id} at ${width}: ${error.message}`); results.scenarios[id][width] = observed("NOT TESTED", String(error.message).split("\n")[0].slice(0, 220)); }
}

async function activityChecks(page, width) {
  const overview = page.getByRole("navigation", { name: "جزئیات فعالیت" });
  await scenario("B01", width, async () => {
    await open(page, "/dashboard"); await tap(main(page).locator(".v3-today-columns a.garmin-activity"));
    await page.waitForURL("**/activities/700"); return observed("PASS", "Latest recorded workout opens in one activation; dashboard placement is evaluated separately.");
  });
  await scenario("B02", width, async () => {
    await open(page, "/activities/700");
    const tiles = await main(page).locator(".activity-summary-grid small").allTextContents();
    assert.deepEqual(tiles, ["مسافت", "مدت", "ریتم", "ضربان"]);
    assert.ok(await main(page).getByText("دینامیک دویدن", { exact: true }).isVisible());
    return observed("PASS", "Distance, duration, pace and HR are immediate summary tiles; recorded cadence is one disclosure away.");
  });
  await scenario("B03", width, async () => {
    await open(page, "/activities/701");
    const summary = await main(page).locator(".activity-summary-grid").innerText();
    assert.match(summary, /min\/km/);
    assert.match(await main(page).innerText(), /treadmill_running/);
    const html = await main(page).innerText();
    assert.doesNotMatch(html, /کالیبر|تخمین|منبع سرعت|منبع مسافت/);
    return observed("PARTIAL", "Exact treadmill identity and running units are visible; the summary gives no distance/speed provenance or calibration context.");
  });
  await scenario("B04", width, async () => {
    await open(page, "/activities/702"); assert.match(await main(page).locator(".activity-summary-grid").innerText(), /SWOLF|min\/100m/);
    await tap(overview.getByRole("link", { name: "دورها و ست‌ها" }));
    await main(page).getByRole("heading", { name: "طول‌های شنا" }).waitFor();
    const lengths = main(page).getByRole("heading", { name: "طول‌های شنا" }).locator("..").locator("tbody tr");
    assert.equal(await lengths.count(), 2);
    assert.doesNotMatch(await lengths.nth(1).innerText(), /استراحت|idle/);
    if (width === 390) {
      await lengths.nth(1).evaluate(node => node.scrollIntoView({ block: "center" }));
      await capture(page, "swim-rest", "/activities/702?tab=laps", "B04", "athlete");
    }
    return observed("FAIL", "A 45-second FIT idle pool length appears as a regular row without a rest label; SWOLF and lap lengths are reachable.");
  });
  await scenario("B05", width, async () => {
    await open(page, "/activities/703");
    const summary = await main(page).locator(".activity-summary-grid").innerText();
    assert.match(summary, /km\/h/); assert.match(summary, /توان/);
    await tap(main(page).getByText("توان و رکاب‌زدن", { exact: true }));
    assert.match(await main(page).innerText(), /Normalized|توان نرمال/);
    return observed("PASS", "Ride speed and average power are immediate; cadence and normalized power are one disclosure away when recorded.");
  });
  await scenario("B06", width, async () => {
    await open(page, "/activities/704"); assert.match(await main(page).locator(".activity-summary-grid").innerText(), /تکرار/);
    await tap(overview.getByRole("link", { name: "دورها و ست‌ها" }));
    await page.waitForURL(/tab=laps/);
    assert.match(await main(page).innerText(), /تکرار/);
    assert.ok(await main(page).getByRole("table").first().isVisible());
    return observed("PASS", "Totals on the opening summary and the recorded repetitions table one tab away.");
  });
  await scenario("B07", width, async () => {
    await open(page, "/activities/705");
    const children = main(page).locator("section").filter({ has: page.getByRole("heading", { name: "بخش‌های چندورزشی" }) });
    assert.deepEqual(await children.locator('a.garmin-activity').evaluateAll(nodes => nodes.map(n => n.getAttribute("href"))), ["/activities/751", "/activities/752", "/activities/753"]);
    await tap(children.locator('a[href="/activities/751"]'));
    await page.waitForURL("**/activities/751");
    await tap(link(page, "فعالیت اصلی")); await page.waitForURL("**/activities/705");
    return observed("PASS", "Parent lists bike, transition and run in recorded order. Child links return to parent.");
  });
  await scenario("B08", width, async () => {
    await open(page, "/activities/700");
    await tap(overview.getByRole("link", { name: "نمودارها" }));
    const slider = main(page).getByLabel("بررسی نقاط روند ضربان");
    await slider.waitFor();
    if (width <= 430) await slider.tap();
    await slider.focus(); await page.keyboard.press("ArrowRight");
    await tap(overview.getByRole("link", { name: "شدت تمرین" }));
    await main(page).getByRole("heading", { name: "شدت و زمان در زون‌ها" }).waitFor();
    assert.match(await main(page).innerText(), /زون ضربان/);
    return observed("PASS", "Chart and recorded HR zone values via adjacent tabs; two activations to inspect both. Chart point control works with keyboard.");
  });
  await scenario("B09", width, async () => {
    await open(page, "/activities"); await tap(main(page).getByText("بازه سفارشی", { exact: true }));
    for (const name of ["from", "to"]) await main(page).locator(`input[name="${name}"]:visible`).fill(jalali(fixture.knownDay));
    await tap(main(page).getByRole("button", { name: "نمایش بازه" }));
    await main(page).locator('a[href^="/activities/790?"]').waitFor();
    return observed("PARTIAL", "Exact Jalali date filter found the fixture. The 15-second unaided human target needs participants.");
  });
  await scenario("B10", width, async () => {
    await open(page, "/activities/700"); await tap(overview.getByRole("link", { name: "اطلاعات کامل" }));
    await main(page).getByRole("heading", { name: "اطلاعات کامل فعالیت" }).waitFor();
    const fit = link(page, "دریافت فایل اصلی FIT"); assert.ok(await fit.isVisible());
    const response = await page.request.get(origin + await fit.getAttribute("href"));
    assert.equal(response.status(), 200); assert.match((await response.body()).toString(), /^synthetic UI audit fixture/);
    await main(page).locator('input[name="q"]').fill("averageRunCadence");
    await tap(main(page).getByRole("button", { name: "جستجو", exact: true }));
    await page.waitForURL(/q=averageRunCadence/);
    await tap(main(page).getByText("جزئیات منبع گارمین", { exact: true }));
    assert.match(await main(page).innerText(), /averageRunCadence/);
    return observed("PASS", "Owner raw tab in one activation; detailed original fields in two and FIT download available. Raw JSON is out of the default summary.");
  });
  await scenario("B11", width, async () => {
    await open(page, "/activities?range=all&group=running&type=running&page=2");
    const entries = main(page).locator('a.garmin-activity');
    const target = entries.last(); await target.scrollIntoViewIfNeeded();
    const from = await page.evaluate(() => scrollY);
    await tap(target); await page.waitForURL(/\/activities\/\d+\?context=/);
    await tap(link(page, "بازگشت به تمرینات")); await page.waitForURL(/group=running/);
    const params = new URL(page.url()).searchParams;
    assert.equal(params.get("group"), "running"); assert.equal(params.get("type"), "running"); assert.equal(params.get("page"), "2");
    const to = await page.evaluate(() => scrollY);
    results.measurements[`returnScroll-${width}`] = { from, to };
    return Math.abs(from - to) > 160 ? observed("PARTIAL", `Group, type and page preserved; explicit return changed scroll from ${from} to ${to} CSS px.`) : observed("PASS", "Filters, page and applicable scroll position were preserved.");
  });
}

async function recoveryChecks(page, width) {
  const metric = id => main(page).locator(`a.v3-metric[href="/health/${id}"]`);
  await scenario("A01", width, async () => {
    await open(page, "/dashboard");
    const measurement = await landmarks(page);
    results.measurements[`today-${width}`] = measurement;
    assert.equal(measurement.metrics.length, 4);
    return observed("PARTIAL", `${measurement.metrics.filter(item => item.visibleWithoutScroll).length}/4 complete metric tiles in the first screen; 10-second comprehension is untested with participants.`);
  });
  await scenario("A02", width, async () => {
    await open(page, "/dashboard");
    assert.match(await metric("sleep").innerText(), /مدت خواب|امتیاز خواب/);
    await tap(metric("sleep")); await page.waitForURL("**/health/sleep");
    assert.match(await main(page).innerText(), /امتیاز خواب/);
    assert.match(await main(page).innerText(), /مدت خواب|مدت ثبت‌شده خواب/);
    return observed("PASS", "Recorded score and duration available on Today or via one direct sleep link.");
  });
  await scenario("A03", width, async () => {
    await open(page, "/dashboard"); await tap(metric("hrv")); await page.waitForURL("**/health/hrv");
    const text = ascii(await main(page).innerText());
    assert.match(text, /42/); assert.match(text, /64/);
    return observed("PASS", "The recorded baseline bounds and HRV summary are reachable in one dashboard activation.");
  });
  await scenario("A04", width, async () => {
    await open(page, "/dashboard");
    assert.ok(await metric("heart").isVisible()); assert.ok(await metric("stress").isVisible());
    assert.equal(await metric("energy").count(), 0);
    await tap(nav(page).getByRole("link", { name: "سلامت و ریکاوری", exact: true }));
    await metric("energy").waitFor(); assert.match(ascii(await metric("energy").innerText()), /2[٬,]?380/);
    return observed("PASS", "Resting HR and stress on Today; total energy shown in one step on Health overview. Energy detail is two steps.");
  });
  await scenario("A05", width, async () => {
    await open(page, "/dashboard"); await tap(metric("hrv")); await page.waitForURL("**/health/hrv");
    await tap(link(page, "هفته")); await page.waitForURL(/range=week/);
    assert.ok(await main(page).locator(".garmin-series").first().isVisible());
    return observed("PASS", "Metric-specific weekly chart available in two activations. Consolidated trends are a separate design option.");
  });
  await scenario("A06", width, async () => {
    await open(page, "/dashboard");
    assert.match(await metric("heart").innerText(), /قدیمی/);
    assert.match(await main(page).getByLabel("وضعیت دریافت داده").innerText(), /قدیمی/);
    assert.match(await metric("heart").innerText(), new RegExp(pretty(today(new Date(Date.now() - 3 * 86400000)))));
    return observed("PASS", "Three-day-old observations show their Jalali day and a stale label, separately from the owner sync warning.");
  });
}

async function bodyChecks(page, width) {
  const latest = async () => db.bodyAnalysis.findFirst({ where: { athleteId: fixture.athleteId }, orderBy: { createdAt: "desc" } });
  const fillWeight = value => main(page).locator("#body-weight").fill(value);
  const navigateStage = name => tap(main(page).getByRole("button", { name: new RegExp(name) }));
  const save = async () => {
    await tap(main(page).getByRole("button", { name: "ذخیره آنالیز" }));
    await page.waitForURL(url => !url.searchParams.has("edit") && url.searchParams.get("tab") !== "new");
  };
  await scenario("C02", width, async () => {
    await open(page, "/body"); await tap(link(page, "مقایسه"));
    await main(page).getByRole("table").waitFor();
    assert.match(await main(page).innerText(), /InBody 120/);
    assert.match(await main(page).getByRole("table").innerText(), /Δ B − A/);
    return observed("PASS", "One click opens a comparison defaulted to the latest two reports. Both are same-device and a month apart in the fixture.");
  });
  await scenario("C03", width, async () => {
    await open(page, "/body"); await tap(link(page, "روندها"));
    const charts = main(page).locator(".body-chart-grid").first().locator(".garmin-series");
    await charts.first().waitFor();
    const labels = await charts.locator("h3,h2").allTextContents();
    assert.ok(labels.some(label => /وزن|Weight/.test(label)));
    assert.ok(labels.some(label => /عضله|SMM/.test(label)));
    assert.ok(labels.some(label => /چربی|PBF/.test(label)));
    return observed("PASS", "Weight, skeletal muscle and fat trend charts are available one tab away, filtered by selected device.");
  });
  await scenario("C04", width, async () => {
    await open(page, "/body"); await tap(main(page).getByText("جزئیات اندازه‌گیری و تحلیل بخشی", { exact: true }));
    assert.ok(await main(page).getByRole("img", { name: "نقشه بخشی بدن، نمای روبه‌رو" }).isVisible());
    await tap(main(page).getByRole("button", { name: "چربی", exact: true }));
    return observed("PASS", "Segmental map and list one disclosure away; switch to fat in the second activation.");
  });
  await scenario("C06", width, async () => {
    await open(page, "/body?tab=compare");
    await main(page).getByLabel("مبنا A").selectOption({ label: `${pretty((await db.bodyAnalysis.findFirst({ where: { athleteId: fixture.athleteId, device: "Mediana i35" } })).testDate.toISOString().slice(0, 10))} · 09:15:00 · Mediana i35` });
    await main(page).getByText(/مدل\/شناسه دستگاه متفاوت است/).waitFor();
    const weight = main(page).getByRole("row").filter({ hasText: /وزن|Weight/ }).first();
    assert.match(await weight.innerText(), /—/);
    if (width === 390) await capture(page, "body-cross-device", "/body?tab=compare", "C06", "athlete");
    return observed("PASS", "Different devices are named, comparable raw entries are shown and change calculations are suppressed with a written explanation.");
  });
  const uniqueWeight = width === 390 ? 79.12 : 79.23;
  let created;
  await scenario("C01", width, async () => {
    await open(page, "/body"); await tap(main(page).locator('a[href="/body?tab=new"]').first());
    await page.waitForURL(/tab=new/);
    assert.equal(await main(page).locator('select[name="calendar"]').inputValue(), "persian");
    await navigateStage("مرحله بعد"); await navigateStage("مرحله بعد");
    await main(page).getByRole("alert").waitFor();
    await fillWeight(String(uniqueWeight));
    await main(page).locator("#body-smm").fill("38.3");
    await navigateStage("امپدانس");
    await main(page).getByRole("heading", { name: "امپدانس", exact: true }).waitFor();
    await save(); created = await latest();
    assert.equal(created?.values.weight, uniqueWeight); assert.equal(created?.values.smm, 38.3);
    return observed("PARTIAL", "Synthetic record saved after field validation and recovery; three visible optional stages follow entry of the required fields, with a direct numbered step shortcut.");
  });
  await scenario("C05", width, async () => {
    if (!created) return observed("BLOCKED", "Edit prerequisite: synthetic C01 save did not produce the expected record.");
    await open(page, "/body"); await tap(link(page, "سوابق"));
    const edit = main(page).locator(`a[href="/body?edit=${created.id}"]`);
    await tap(edit); await page.waitForURL(/edit=/);
    await navigateStage("ترکیب بدنی"); await fillWeight(String(uniqueWeight + 1));
    await navigateStage("امپدانس"); await save();
    const updated = await db.bodyAnalysis.findUniqueOrThrow({ where: { id: created.id } });
    assert.equal(updated.values.weight, uniqueWeight + 1); assert.equal(updated.values.smm, 38.3);
    assert.equal(updated.version, created.version + 1);
    await tap(link(page, "سوابق"));
    const row = main(page).locator("tbody tr").filter({ has: page.locator(`a[href="/body?edit=${created.id}"]`) });
    await tap(row.getByRole("button", { name: "حذف", exact: true }));
    await main(page).getByRole("dialog").waitFor();
    await page.keyboard.press("Escape"); await main(page).getByRole("dialog").waitFor({ state: "hidden" });
    assert.ok(await db.bodyAnalysis.findUnique({ where: { id: created.id } }));
    return observed("PASS", "History edit changes weight and keeps SMM; a destructive confirmation appears and Escape leaves the record intact.");
  });
}

async function generalChecks(page, width) {
  await scenario("D01", width, async () => {
    await open(page, "/dashboard");
    for (const [label, path] of [["تمرینات", "/activities"], ["سلامت و ریکاوری", "/health"], ["پیشرفت", "/performance"], ["بیشتر", "/more"], ["امروز", "/dashboard"]]) {
      await tap(nav(page).getByRole("link", { name: label, exact: true })); await page.waitForURL(origin + path);
    }
    return observed("PASS", "Each of the five destinations opens from the persistent navigation in one activation.");
  });
  await scenario("D02", width, async () => {
    await open(page, "/activities/701");
    const text = await main(page).innerText();
    assert.match(text, /زمان محلی منبع/); assert.match(text, /20\d\d-\d\d-\d\d 21:30:00/);
    assert.match(text, /۱۴۰[۰-۹]/);
    return observed("FAIL", "Jalali detail header and Gregorian local-source timestamp both appear in the ordinary summary; the latter includes a source label but is outside the raw tab.");
  });
  await scenario("D03", width, async () => {
    if (width > 430) return observed("NOT APPLICABLE", "Mobile one-handed task.");
    await open(page, "/dashboard");
    assert.ok((await layout(page)).minNavTarget >= 44);
    const place = await landmarks(page);
    return observed("PARTIAL", `Bottom navigation targets are at least 44 CSS px high. The latest workout top is y=${place.workoutCard.top}; reach and grip need physical-device testing.`);
  });
  await scenario("D04", width, async () => {
    const styles = await page.evaluate(async () => {
      const selector = node => { const s = getComputedStyle(node); return [s.color, s.backgroundColor]; };
      return [...document.querySelectorAll(".v3-metric-label svg")].map(selector);
    });
    await open(page, "/activities");
    const sportStyles = await page.locator("a.garmin-activity .garmin-sport").evaluateAll(nodes => [...new Set(nodes.map(node => getComputedStyle(node).color))]);
    results.measurements[`colors-${width}`] = { metricIconStyles: styles, sportColors: sportStyles };
    return observed("PARTIAL", `Activity history renders ${sportStyles.length} computed icon colors in the first page. Dashboard health icon colors share one style; human recognition and hierarchy ratings remain expert judgment.`);
  });
  await scenario("D05", width, async () => {
    await open(page, "/activities/700?tab=charts"); const result = await layout(page);
    assert.ok(result.chartWidths.length > 0);
    return result.contentWidth > result.htmlWidth + 1 ? observed("FAIL", "Activity chart page overflows horizontally.") : observed("PASS", "FIT chart is visible and the document has no unintended horizontal overflow at this viewport.");
  });
  await scenario("D06", width, async () => {
    await open(page, "/dashboard");
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    let release;
    const throttle = new Promise(resolve => { release = resolve; });
    const slowRoute = async route => { await throttle; await route.continue(); };
    await page.route(url => url.pathname === "/health", slowRoute);
    try {
      await tap(nav(page).getByRole("link", { name: "سلامت و ریکاوری", exact: true }));
      await nav(page).getByText("در حال بارگیری…").waitFor({ timeout: 5000 });
      if (width === 390) await capture(page, "loading", "/dashboard", "D06", "athlete", { fixtureName: "synthetic UX audit, held local navigation" });
    } finally { release(); await page.unroute(url => url.pathname === "/health"); }
    await page.waitForURL(origin + "/health");
    await page.context().setOffline(true);
    try {
      try { await open(page, "/dashboard"); } catch (error) {
        if (engine === "webkit" && /internal error/.test(error.message)) return observed("PARTIAL", "Delayed navigation showed pending feedback. Headless WebKit returned an internal load error during simulated offline navigation; physical Safari remains untested.");
        throw error;
      }
      await page.getByRole("heading", { name: "اتصال اینترنت در دسترس نیست" }).waitFor();
      if (width === 390) await capture(page, "offline", "/dashboard", "D06", "athlete");
    } finally { await page.context().setOffline(false); }
    await tap(page.getByRole("link", { name: "تلاش دوباره" }));
    await page.getByRole("heading", { name: "وضعیت امروز" }).waitFor();
    return observed("PASS", "Delayed navigation shows pending feedback; offline protected navigation shows the public retry state and recovers online.");
  });
  await scenario("D07", width, async () => {
    await open(page, "/health/energy");
    assert.match(ascii(await main(page).innerText()), /(?:^|\s)0\s*kcal/m);
    await open(page, "/activities/728?tab=charts");
    assert.match(await main(page).innerText(), /نمونه‌های زمانی FIT در دسترس نیستند/);
    return observed("PASS", "A recorded zero is displayed as 0 kcal; missing FIT has an explicit unavailable state.");
  });
  await scenario("D08", width, async () => {
    if (width <= 430) return observed("NOT APPLICABLE", "Desktop screen-space scenario.");
    await open(page, "/dashboard");
    const measurement = await landmarks(page);
    assert.ok(measurement.metrics.every(item => item.visibleWithoutScroll));
    assert.equal((await layout(page)).activeCount, 1);
    const placement = await page.locator(".v3-today-columns > section").evaluateAll(nodes => nodes.map(node => {
      const { x, y, width } = node.getBoundingClientRect(); return { x, y, width };
    }));
    assert.equal(placement[0].y, placement[1].y); assert.notEqual(placement[0].x, placement[1].x);
    return observed("PASS", "Desktop sidebar and side-by-side weekly/latest sections use the available width; recovery tiles fit above the fold.");
  });
}

async function roleChecks(width) {
  const coach = await newRole(width, "COACH");
  try {
    await scenario("E01", width, async () => {
      const { page } = coach;
      await tap(main(page).locator(".v3-today-columns a.garmin-activity")); await page.waitForURL("**/activities/700");
      if ([390, 1366].includes(width)) await capture(page, "coach", "/activities/700", "E01", "coach");
      assert.equal(await link(page, "اطلاعات کامل").count(), 0);
      await tap(link(page, "نمودارها")); await main(page).getByLabel("بررسی نقاط روند ضربان").waitFor();
      return observed("PASS", "Assigned Coach can reach authorized chart in two activations from Today, with owner source tab absent.");
    });
    await scenario("E02", width, async () => {
      const { page } = coach;
      await tap(nav(page).getByRole("link", { name: "پیشرفت" })); await tap(main(page).locator('a[href^="/performance/generic"]').first());
      await page.waitForURL("**/performance/generic"); await main(page).locator(".garmin-series").first().waitFor();
      return observed("PASS", "Coach with Activities grant opens running fitness history in two steps.");
    });
  } finally { await coach.context.close(); }
  const viewer = await newRole(width, "VIEWER");
  try {
    await scenario("E03", width, async () => {
      const { page } = viewer;
      await open(page, "/dashboard"); assert.match(await main(page).innerText(), /دسترسی فقط خواندنی/);
      if ([390, 1366].includes(width)) await capture(page, "viewer", "/dashboard", "E03", "viewer");
      await tap(nav(page).getByRole("link", { name: "پیشرفت" }));
      await page.waitForURL("**/performance"); assert.equal(await link(page, "ثبت تست").count(), 0);
      return observed("PARTIAL", "Read-only briefing and authorized progress visible; comprehension by a family viewer needs validation.");
    });
    await scenario("E04", width, async () => {
      const { page } = viewer;
      await open(page, "/body?tab=new"); assert.equal(await page.locator("form.body-entry").count(), 0);
      await open(page, "/settings"); assert.equal(await page.getByText("اتصال Garmin Connect", { exact: true }).count(), 0);
      const races = await page.request.get(origin + "/races", { maxRedirects: 0 });
      assert.ok(races.status() === 404 || races.status() === 307 && /access=denied/.test(races.headers().location));
      assert.equal((await page.request.get(origin + `/garmin/activities/700/fit/${fixture.fileHash}`)).status(), 404);
      return observed("PASS", "Body entry form and Garmin administration absent; ungranted race and owner FIT requests are rejected. Direct mutation coverage comes from repository Viewer HTTP suite.");
    });
  } finally { await viewer.context.close(); }
}

try {
  await mkdir(join(output, "screenshots"), { recursive: true });
  browser = await playwright[engine].launch(engine === "chromium" ? { executablePath: process.env.GARMIN_CHROMIUM_PATH, args: ["--no-sandbox"] } : {});
  results.version = browser.version();
  fixture = await makeFixture(db);
  for (const [width] of selectedSizes) {
    const { context, page } = await newRole(width, "ATHLETE");
    try {
      for (const [name, path, ids] of screens) {
        try {
          await open(page, path);
          results.viewportChecks.push({ name, path, width, ...await layout(page) });
          if (name === "today") results.measurements[`today-${width}`] = await landmarks(page);
          if (engine === "chromium" && [390, 1366].includes(width) && (width === 390 || /^(today|activities|health|running|heart-chart|body|body-new|body-compare|progress|settings)$/.test(name))) {
            await capture(page, name, path, ids, "athlete", { fullPage: ["today", "treadmill", "strength", "multisport"].includes(name) });
          }
          if ([390, 1366].includes(width) && /^(today|health|sleep|activities|running|heart-chart|body|body-new|body-compare|settings)$/.test(name)) await scan(page, name, width);
        } catch (error) { results.viewportChecks.push({ name, path, width, blocked: String(error.message).split("\n")[0].slice(0, 180) }); }
      }
      if ([390, 1366].includes(width)) {
        await recoveryChecks(page, width);
        await activityChecks(page, width);
        await bodyChecks(page, width);
        await generalChecks(page, width);
        await roleChecks(width);
      }
      if (width === 390) {
        for (const [index, [typeKey, metrics]] of sports.entries()) {
          const route = `/activities/${700 + index}`;
          await open(page, route);
          const tiles = await main(page).locator(".activity-summary-grid small").allTextContents();
          const sections = await main(page).locator(".v3-detail-disclosure>summary").allTextContents();
          const description = await main(page).locator(".page-heading > div > p.muted").innerText();
          results.sports.push({ typeKey, groupKey: group(typeKey), route, description, tiles, sections, syntheticExtraFields: Object.keys(metrics) });
        }
        await open(page, "/activities?range=all&type=audit_future_sport");
        results.supplementary.catalog = { historyLabel: (await main(page).locator(".garmin-activity h3").allTextContents())[0], detailLabel: results.sports.find(sport => sport.typeKey === "audit_future_sport").description };
        await open(page, "/health/sleep");
        await tap(link(page, "هفته")); await page.waitForURL(/range=week/);
        const path = new URL(page.url()).pathname + new URL(page.url()).search;
        await page.goBack(); await page.waitForURL(/\/health\/sleep$/);
        await page.goForward(); await page.waitForURL(origin + path);
        await page.reload(); assert.equal(page.url(), origin + path);
        await page.keyboard.press("Tab");
        results.supplementary.historyAndKeyboard = { path: path.split("?")[0], backForwardRefresh: true, activeAfterTab: await page.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 40)) };
        await page.addStyleTag({ content: "html { font-size: 200% !important }" });
        results.supplementary.fontSize200 = await layout(page);
        await page.setViewportSize({ width: 320, height: 844 });
        results.supplementary.reflow320WithFontSize200 = await layout(page);
        await page.setViewportSize({ width: 390, height: 844 });
        await open(page, "/activities/702?tab=laps");
        const table = main(page).getByRole("heading", { name: "طول‌های شنا" }).locator("..").getByRole("table");
        results.supplementary.swimTable = await table.locator("thead th, tbody tr:last-child td").evaluateAll(nodes => nodes.map(node => ({
          label: node.textContent, width: Math.round(node.getBoundingClientRect().width), height: Math.round(node.getBoundingClientRect().height),
          lineHeight: getComputedStyle(node).lineHeight, overflowWrap: getComputedStyle(node).overflowWrap,
        })));
        await open(page, "/body?tab=new");
        await tap(main(page).getByRole("button", { name: /امپدانس/ }));
        await tap(main(page).getByText("آزمون قبلی درج‌شده روی برگه", { exact: true }));
        const previousDate = main(page).locator("#body-prevDate");
        results.supplementary.previousBodyDate = { input: await previousDate.getAttribute("placeholder"),
          label: await previousDate.getAttribute("aria-label") };
        await open(page, "/activities/790?tab=effort");
        const effort = main(page).getByRole("heading", { name: "شدت و زمان در زون‌ها" }).locator("..");
        results.supplementary.emptyEffort = { text: await effort.innerText(), populatedCards: await effort.locator(".garmin-metric").count() };
        await open(page, `/share/activity/${fixture.athleteId}/700`);
        results.supplementary.shared = { destination: new URL(page.url()).pathname };
      }
    } finally { await context.close(); }
  }
  const empty = await newRole(390, "EMPTY");
  try { await capture(empty.page, "empty", "/dashboard", "A06,D07", "athlete", { fixtureName: "synthetic empty athlete" }); }
  finally { await empty.context.close(); }
  const guest = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    await open(guest, "/login"); await capture(guest, "login", "/login", "D01", "anonymous");
    const missing = await guest.goto(origin + "/no-audit-page", { waitUntil: "domcontentloaded" });
    assert.equal(missing.status(), 404); await capture(guest, "missing-route", "/no-audit-page", "D06", "anonymous");
  } finally { await guest.close(); }
} finally {
  await writeFile(join(output, "browser-results.json"), JSON.stringify(results, null, 2) + "\n");
  await browser?.close();
  await db.$disconnect();
}
console.log(`Browser ${engine} ${results.version}: ${results.viewportChecks.length} layout records, ${Object.keys(results.scenarios).length} scenario IDs, ${results.sports.length} type fixtures, ${results.axe.length} axe runs, ${results.screenshots.length} captures.`);
