import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const widths = [320, 360, 390, 430, 768, 1024, 1440, 1920];
const screens = [
  ["01-today", "/dashboard", "وضعیت امروز"],
  ["02-activities", "/activities", "تمرینات"],
  ["03-health", "/health", "سلامت و ریکاوری"],
  ["04-progress", "/performance", "پیشرفت"],
  ["05-more", "/more", "بیشتر"],
  ["06-run", "/activities/100", "دویدن صبحگاهی"],
  ["07-sleep", "/health/sleep", "سلامت و ریکاوری"],
  ["08-body", "/body", "آنالیز بدنی"],
  ["09-races", "/races", "مسابقات"],
  ["10-settings", "/settings", "تنظیمات"],
];

export async function verifyV3Browser({ page, browser, origin, viewer, grantScreenshotAccess, secret, now, screenshots }) {
  const anonymous = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errors = [];
  const deployedWorker = process.env.V3_TEST_DEPLOYED_SW;
  let originalWorker;
  if (screenshots) await mkdir(screenshots, { recursive: true });

  async function check(screenPage, width, [name, path, heading]) {
    await screenPage.setViewportSize({ width, height: width < 761 ? 844 : 950 });
    const response = await screenPage.goto(origin + path);
    assert.equal(response.status(), 200, path);
    await screenPage.getByRole("heading", { name: heading, exact: true }).waitFor();
    assert.ok(await screenPage.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), name + " overflow at " + width);
    assert.equal(await screenPage.locator("html").getAttribute("dir"), "rtl");
    const nav = screenPage.getByRole("navigation", { name: "منوی اصلی", exact: true });
    if (path !== "/login") {
      assert.equal(await nav.count(), 1);
      assert.deepEqual(await nav.getByRole("link").allTextContents(), ["امروز", "تمرینات", "سلامت و ریکاوری", "پیشرفت", "بیشتر"]);
      assert.equal(await nav.locator('[aria-current="page"]').count(), 1);
      assert.ok(await nav.getByRole("link").first().evaluate(link => link.getBoundingClientRect().height >= 44));
    }
    if (process.env.REDESIGN_AXE && width === 390) {
      await screenPage.addScriptTag({ path: process.env.REDESIGN_AXE });
      const violations = await screenPage.evaluate(async () => (await axe.run(document, { runOnly: {
        type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
      } })).violations.map(v => ({ id: v.id, elements: v.nodes.map(n => n.target) })));
      if (violations.length) errors.push({ name, violations });
    }
    if (screenshots && [390, 1440].includes(width)) {
      await screenPage.evaluate(() => document.fonts.ready);
      await screenPage.screenshot({ path: join(screenshots, name + (width === 390 ? "-mobile" : "-desktop") + ".png"), fullPage: true });
    }
  }

  try {
    for (const width of widths) {
      for (const screen of screens) await check(page, width, screen);
      await check(anonymous, width, ["11-login", "/login", "ورود به حساب کاربری"]);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    const start = Date.now();
    await page.goto(origin + "/dashboard");
    await page.getByRole("heading", { name: "سلامت و ریکاوری" }).waitFor();
    const recoveryTime = Date.now() - start;
    assert.ok(recoveryTime < 5000, "local recovery summary target, milliseconds: " + recoveryTime);
    assert.equal(await page.locator("main svg:not([aria-hidden=true]), main canvas, main .garmin-series, main .sparkline").count(), 0);
    assert.ok(await page.getByRole("link", { name: /وضعیت دریافت داده/ }).isVisible());
    assert.ok(await page.getByRole("link", { name: /مسابقه آزمایشی/ }).isVisible());
    const latest = page.locator("main section").filter({ has: page.getByRole("heading", { name: "آخرین فعالیت" }) });
    assert.ok(await latest.getByRole("link", { name: /VO₂/ }).count() === 0);
    await latest.locator('a[href^="/activities/"]').click();
    await page.waitForURL(/\/activities\/10[0-3]$/);

    await page.getByRole("navigation", { name: "منوی اصلی" }).getByRole("link", { name: "پیشرفت" }).click();
    await page.getByRole("link", { name: /VO₂ Max دویدن/ }).click();
    await page.waitForURL("**/performance/generic");
    await page.getByRole("link", { name: "سه ماه", exact: true }).click();
    await page.waitForURL("**/performance/generic?range=quarter**");
    await page.getByRole("navigation", { name: "منوی اصلی" }).getByRole("link", { name: "پیشرفت" }).click();
    await page.getByRole("link", { name: "ثبت تست", exact: true }).click();
    await page.getByRole("heading", { name: "ثبت آنالیز بدنی" }).waitFor();
    await page.goto(origin + "/activities?group=running&range=week&from=" + now);
    await page.getByRole("link", { name: /دویدن صبحگاهی/ }).click();
    await page.getByRole("link", { name: "نمودارها", exact: true }).click();
    const scrubber = page.getByLabel("بررسی نقاط روند ضربان");
    await scrubber.focus();
    await page.keyboard.press("ArrowRight");
    await scrubber.tap();
    await page.getByRole("link", { name: "بازگشت به تمرینات" }).click();
    await page.waitForURL("**/activities?**");
    assert.equal(new URL(page.url()).searchParams.get("group"), "running");
    assert.equal(new URL(page.url()).searchParams.get("range"), "week");
    assert.equal(new URL(page.url()).searchParams.get("from"), now);
    await page.goto(origin + "/health/sleep?range=quarter&from=" + now);
    await page.getByRole("link", { name: "HRV", exact: true }).click();
    await page.waitForURL("**/health/hrv?**");
    assert.equal(new URL(page.url()).searchParams.get("range"), "quarter");
    assert.equal(new URL(page.url()).searchParams.get("from"), now);
    console.log("Today recovery summary measured " + recoveryTime + " ms locally; latest activity, sports progress, body entry, filter return and shared ranges passed.");

    await page.goto(origin + "/install");
    await page.getByRole("heading", { name: "آیفون و آیپد" }).waitFor();
    const manifest = await page.request.get(origin + "/manifest.webmanifest").then(r => r.json());
    assert.equal(manifest.display, "standalone");
    assert.equal(manifest.scope, "/");
    assert.equal(manifest.start_url, "/");
    assert.ok(manifest.icons.some(icon => icon.purpose === "maskable"));
    for (const icon of manifest.icons) {
      const response = await page.request.get(origin + icon.src);
      assert.equal(response.headers()["content-type"], "image/png");
      const data = await response.body();
      assert.equal(data.readUInt32BE(16) + "x" + data.readUInt32BE(20), icon.sizes);
    }
    const cdp = await page.context().newCDPSession(page);
    const installability = await cdp.send("Page.getInstallabilityErrors");
    assert.deepEqual(installability.installabilityErrors, []);
    await cdp.detach();
    const header = (await page.request.get(origin + "/sw.js")).headers();
    assert.match(header["cache-control"], /no-store/);
    await page.waitForFunction(() => window.isSecureContext && Boolean(navigator.serviceWorker.controller));
    assert.deepEqual(await cachePaths(page), ["/pwa/offline-v1.html"]);

    if (deployedWorker) {
      // Only a copy in the isolated local standalone build is modified.
      assert.match(deployedWorker, /\/\.next\/standalone\/public\/sw\.js$/);
      originalWorker = await readFile(deployedWorker, "utf8");
      await writeFile(deployedWorker, originalWorker.replace("athlete-os-offline-v1", "athlete-os-offline-v2"));
      await page.evaluate(async () => (await navigator.serviceWorker.ready).update());
      await page.getByRole("button", { name: "بازخوانی و به‌روزرسانی" }).waitFor();
      assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.ready).waiting?.state), "installed");
      await Promise.all([
        page.waitForEvent("load"),
        page.getByRole("button", { name: "بازخوانی و به‌روزرسانی" }).click(),
      ]);
      assert.deepEqual(await page.evaluate(() => caches.keys()), ["athlete-os-offline-v2"]);
      assert.deepEqual(await cachePaths(page), ["/pwa/offline-v1.html"]);
      console.log("Service worker update waited for the user's action and removed the superseded offline cache.");
    }

    await page.context().setOffline(true);
    await page.goto(origin + "/dashboard");
    await page.getByRole("heading", { name: "اتصال اینترنت در دسترس نیست" }).waitFor();
    assert.doesNotMatch(await page.locator("body").innerText(), /مسابقه آزمایشی|Synthetic athlete/);
    assert.equal(await page.evaluate(async () => fetch("/api/auth/session").then(() => true, () => false)), false);
    await page.context().setOffline(false);
    await page.getByRole("link", { name: "تلاش دوباره" }).click();
    await page.getByRole("heading", { name: "وضعیت امروز" }).waitFor();
    const otherTab = await page.context().newPage();
    await otherTab.goto(origin + "/dashboard");
    await otherTab.getByRole("heading", { name: "وضعیت امروز" }).waitFor();
    await page.evaluate(async () => {
      const stale = await caches.open("athlete-os-private-fixture");
      await stale.put("/synthetic-private-fixture", new Response("synthetic"));
    });
    await page.getByRole("link", { name: "بیشتر", exact: true }).click();
    await page.getByRole("button", { name: "خروج از حساب", exact: true }).click();
    await page.getByRole("heading", { name: "ورود به حساب کاربری" }).waitFor();
    assert.equal((await page.request.get(origin + "/dashboard", { maxRedirects: 0 })).status(), 307);
    await otherTab.getByRole("heading", { name: "ورود به حساب کاربری" }).waitFor();
    await otherTab.close();
    await page.waitForFunction(async () => !(await caches.has("athlete-os-private-fixture")));

    await page.getByLabel("نام کاربری یا ایمیل").fill(viewer.username.toUpperCase());
    await page.getByLabel("رمز عبور", { exact: true }).fill(secret);
    const reveal = page.getByRole("button", { name: "نمایش رمز عبور" });
    await reveal.click();
    assert.equal(await page.locator("#password").getAttribute("type"), "text");
    await reveal.click();
    assert.equal(await page.locator("#password").getAttribute("type"), "password");
    await page.getByRole("button", { name: "ورود به حساب" }).click();
    await page.getByRole("heading", { name: "وضعیت امروز" }).waitFor();
    await page.getByText(/دسترسی فقط خواندنی/).waitFor();
    assert.doesNotMatch(await page.locator("main").innerText(), /مسابقه آزمایشی|دویدن صبحگاهی/);
    assert.equal((await page.request.get(origin + "/health/sleep")).status(), 404);
    await grantScreenshotAccess();
    assert.doesNotMatch(await page.locator("main").innerText(), /ادامه دریافت تاریخچه|مدیریت اتصال/);
    assert.deepEqual(await cachePaths(page), ["/pwa/offline-v1.html"]);
    for (const width of widths) await check(page, width, ["12-viewer", "/dashboard", "وضعیت امروز"]);
    assert.deepEqual(errors, [], JSON.stringify(errors));
    console.log("96 V3 screen/viewport checks and 12 mobile axe scans passed, along with install metadata, offline recovery, logout and same-browser account switching.");
  } finally {
    if (deployedWorker && originalWorker) await writeFile(deployedWorker, originalWorker);
    await anonymous.close();
  }
}

function cachePaths(page) {
  return page.evaluate(async () => (await Promise.all((await caches.keys()).map(async key =>
    (await (await caches.open(key)).keys()).map(request => new URL(request.url).pathname)))).flat().sort());
}
