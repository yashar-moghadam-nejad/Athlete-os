import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const tickMs = 5 * 60_000;
const maxWorkerMs = 6 * 60_000;
const graceMs = 20_000;
const log = (event, fields = {}) => console.log(JSON.stringify({
  at: new Date().toISOString(), component: "container_supervisor", event, ...fields,
}));

export async function supervise({
  webScript, workerScript, schedulerEnabled, intervalMs = tickMs,
  workerTimeoutMs = maxWorkerMs, shutdownGraceMs = graceMs,
}) {
  const children = new Set();
  let worker;
  let interval;
  let stopping = false;
  let exitCode = 0;
  let finish;
  const finished = new Promise(resolve => { finish = resolve; });

  function stopChild(entry) {
    if (entry.killTimer) return;
    clearTimeout(entry.runTimer);
    entry.child.kill("SIGTERM");
    entry.killTimer = setTimeout(() => {
      log("child_force_stopped", { role: entry.role });
      entry.child.kill("SIGKILL");
    }, shutdownGraceMs);
  }

  function stop(reason, code = 0) {
    if (stopping) return;
    stopping = true;
    exitCode = code;
    clearInterval(interval);
    log("shutdown_started", { reason });
    for (const entry of children) stopChild(entry);
    if (!children.size) finish();
  }

  function startChild(role, path) {
    // Direct Node children keep application and Worker logs on the container streams.
    const child = spawn(process.execPath, [path], { stdio: ["ignore", "inherit", "inherit"] });
    const entry = { child, role };
    const started = performance.now();
    children.add(entry);
    child.on("error", () => log("child_process_error", { role }));
    child.once("close", (code, signal) => {
      clearTimeout(entry.runTimer);
      clearTimeout(entry.killTimer);
      children.delete(entry);
      log("child_exited", { role, code, signal, durationMs: Math.round(performance.now() - started) });
      if (role === "worker") worker = undefined;
      if (role === "web" && !stopping) stop("web_exited", code || 1);
      if (stopping && !children.size) finish();
    });
    return entry;
  }

  function tick() {
    if (stopping) return;
    if (worker) {
      log("scheduler_tick_skipped", { reason: "worker_running" });
      return;
    }
    const entry = startChild("worker", workerScript);
    worker = entry;
    entry.child.once("spawn", () => log("scheduler_worker_launched"));
    entry.runTimer = setTimeout(() => {
      log("scheduler_worker_timeout", { timeoutMs: workerTimeoutMs });
      stopChild(entry);
    }, workerTimeoutMs);
  }

  const onTerm = () => stop("SIGTERM");
  const onInt = () => stop("SIGINT");
  process.on("SIGTERM", onTerm);
  process.on("SIGINT", onInt);

  try {
    const web = startChild("web", webScript);
    web.child.once("spawn", () => {
      if (stopping) return;
      log("scheduler_configured", { enabled: schedulerEnabled, ...(schedulerEnabled ? { intervalMs } : {}) });
      if (schedulerEnabled) {
        interval = setInterval(tick, intervalMs);
        tick();
      }
    });
    await finished;
    log("shutdown_finished", { exitCode });
    return exitCode;
  } finally {
    process.off("SIGTERM", onTerm);
    process.off("SIGINT", onInt);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await supervise({
    webScript: fileURLToPath(new URL("./server.js", import.meta.url)),
    workerScript: fileURLToPath(new URL("./operator/scripts/garmin-sync.mjs", import.meta.url)),
    schedulerEnabled: process.env.GARMIN_SCHEDULER_ENABLED === "true",
  });
}
