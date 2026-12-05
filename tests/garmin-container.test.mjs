import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { copyFile, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { setTimeout as delay } from "node:timers/promises";
import test from "node:test";

const supervisor = new URL("../scripts/container-start.mjs", import.meta.url);

async function fixture(t) {
  const dir = await mkdtemp(join(tmpdir(), "athlete-supervisor-"));
  const app = join(dir, "server.js");
  const workerDir = join(dir, "operator", "scripts");
  const worker = join(workerDir, "garmin-sync.mjs");
  const main = join(dir, "container-start.mjs");
  const log = 'const log = (event, fields = {}) => console.log(JSON.stringify({ event, ...fields }));';
  const webExit = join(dir, "web-exit");
  const workerExit = join(dir, "worker-exit");
  await mkdir(workerDir, { recursive: true });
  await Promise.all([
    copyFile(supervisor, main),
    writeFile(app, `
      const { existsSync } = require("node:fs");
      ${log}
      process.on("SIGTERM", () => { log("fixture_web_stop"); process.exit(0); });
      setInterval(() => { if (existsSync(${JSON.stringify(webExit)})) process.exit(23); }, 15);
      log("fixture_web_ready");
    `),
    writeFile(worker, `
      import { existsSync } from "node:fs";
      ${log}
      process.on("SIGTERM", () => {
        if (process.env.FIXTURE_STUBBORN === "true") return;
        log("fixture_worker_stop");
        process.exit(0);
      });
      setInterval(() => { if (existsSync(${JSON.stringify(workerExit)})) process.exit(7); }, 15);
      log("fixture_worker_ready", { pid: process.pid });
      console.error(JSON.stringify({ event: "fixture_worker_stderr" }));
    `),
  ]);

  const processes = [];
  t.after(async () => {
    for (const { child, done } of processes) {
      if (child.exitCode === null && child.signalCode === null) child.kill("SIGTERM");
      await done;
    }
    await rm(dir, { recursive: true, force: true });
  });

  function launch({ fromContainer = false, enabled = true, stubborn = false, ...overrides } = {}) {
    const options = { webScript: app, workerScript: worker, schedulerEnabled: enabled,
      intervalMs: 120, workerTimeoutMs: 4_000, shutdownGraceMs: 500, ...overrides };
    const args = fromContainer ? [main] : ["--input-type=module", "-e",
      `import { supervise } from ${JSON.stringify(supervisor.href)}; process.exitCode = await supervise(${JSON.stringify(options)});`];
    const env = { ...process.env, GARMIN_SYNC_CONFIGURED: "true", FIXTURE_STUBBORN: String(stubborn) };
    delete env.GARMIN_SCHEDULER_ENABLED;
    if (enabled === true) env.GARMIN_SCHEDULER_ENABLED = "true";
    const child = spawn(process.execPath, args, { env, stdio: ["ignore", "pipe", "pipe"] });
    const done = once(child, "close");
    const events = [];
    for (const stream of ["stdout", "stderr"]) {
      createInterface({ input: child[stream] }).on("line", line => {
        try { events.push({ ...JSON.parse(line), stream }); }
        catch { events.push({ event: "unstructured_output", line, stream }); }
      });
    }
    processes.push({ child, done });

    async function until(predicate, description) {
      const deadline = Date.now() + 8_000;
      while (!predicate(events)) {
        assert.equal(child.exitCode, null, JSON.stringify(events));
        assert.ok(Date.now() < deadline, description + " missing from " + JSON.stringify(events));
        await delay(15);
      }
    }
    const seen = (event, match = () => true) =>
      until(events => events.some(item => item.event === event && match(item)), event);
    return { child, done, events, seen, until };
  }

  return { launch, webExit, workerExit };
}

test("container startup defaults to web only even when the Settings indicator is true", async t => {
  const { launch } = await fixture(t);
  const run = launch({ fromContainer: true, enabled: false });
  await run.seen("scheduler_configured", item => item.enabled === false);
  await run.seen("fixture_web_ready");
  run.child.kill("SIGTERM");
  assert.deepEqual(await run.done, [0, null]);
  assert.ok(run.events.some(item => item.event === "fixture_web_stop"));
  assert.ok(run.events.every(item => item.event !== "scheduler_worker_launched"));
});

test("container start and restart launch a Worker immediately on the five-minute schedule", async t => {
  const { launch } = await fixture(t);
  for (let i = 0; i < 2; i++) {
    const run = launch({ fromContainer: true, enabled: true });
    await run.seen("scheduler_configured", item => item.enabled && item.intervalMs === 300_000);
    await run.seen("fixture_worker_ready");
    await run.seen("fixture_worker_stderr", item => item.stream === "stderr");
    await run.seen("fixture_web_ready");
    run.child.kill("SIGTERM");
    assert.deepEqual(await run.done, [0, null]);
    assert.ok(run.events.some(item => item.event === "fixture_worker_stop"));
    assert.ok(run.events.some(item => item.event === "fixture_web_stop"));
  }
});

test("busy ticks skip and a failed Worker waits for the next tick without stopping the web app", async t => {
  const { launch, workerExit } = await fixture(t);
  const run = launch();
  await run.seen("fixture_web_ready");
  await run.seen("fixture_worker_ready");
  await run.until(events => events.filter(item => item.event === "scheduler_tick_skipped").length >= 2, "two busy ticks");
  assert.equal(run.events.filter(item => item.event === "scheduler_worker_launched").length, 1);
  await writeFile(workerExit, "");
  await run.seen("child_exited", item => item.role === "worker" && item.code === 7);
  await run.until(events => events.filter(item => item.event === "fixture_worker_ready").length >= 2, "scheduled restart");
  const firstExit = run.events.findIndex(item => item.event === "child_exited" && item.role === "worker");
  const secondLaunch = run.events.findLastIndex(item => item.event === "scheduler_worker_launched");
  assert.ok(secondLaunch > firstExit);
  assert.ok(run.events.every(item => item.event !== "child_exited" || item.role !== "web"));
  run.child.kill("SIGTERM");
  assert.deepEqual(await run.done, [0, null]);
});

test("an unresponsive Worker is bounded and a web crash shuts down the remaining child", async t => {
  const { launch, webExit } = await fixture(t);
  const run = launch({ stubborn: true, workerTimeoutMs: 600, shutdownGraceMs: 150 });
  await run.seen("fixture_worker_ready");
  await run.seen("scheduler_worker_timeout");
  await run.seen("child_exited", item => item.role === "worker" && item.signal === "SIGKILL");
  await run.until(events => events.filter(item => item.event === "fixture_worker_ready").length >= 2, "Worker following timeout");
  await writeFile(webExit, "");
  assert.deepEqual(await run.done, [23, null]);
  assert.ok(run.events.some(item => item.event === "shutdown_started" && item.reason === "web_exited"));
  assert.equal(run.events.filter(item => item.event === "child_exited" && item.role === "worker").length, 2);
});
