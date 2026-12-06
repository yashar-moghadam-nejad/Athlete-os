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
  workerScript, schedulerEnabled, intervalMs = tickMs,
  workerTimeoutMs = maxWorkerMs, shutdownGraceMs = graceMs,
  workerEnv = process.env, workerUid, workerGid, stopSignal,
}) {
  log("scheduler_configured", { enabled: schedulerEnabled, ...(schedulerEnabled ? { intervalMs } : {}) });
  if (!schedulerEnabled) return 0;

  let worker;
  let runTimer;
  let killTimer;
  let stopping = false;
  let finish;
  const finished = new Promise(resolve => { finish = resolve; });

  function stopChild() {
    if (!worker || killTimer) return;
    clearTimeout(runTimer);
    worker.kill("SIGTERM");
    killTimer = setTimeout(() => {
      log("child_force_stopped", { role: "worker" });
      worker.kill("SIGKILL");
    }, shutdownGraceMs);
  }

  function tick() {
    if (stopping) return;
    if (worker) {
      log("scheduler_tick_skipped", { reason: "worker_running" });
      return;
    }
    const started = performance.now();
    worker = spawn(process.execPath, [workerScript], { stdio: ["ignore", "inherit", "inherit"],
      env: workerEnv, uid: workerUid, gid: workerGid });
    worker.once("spawn", () => log("scheduler_worker_launched"));
    worker.on("error", () => log("child_process_error", { role: "worker" }));
    worker.once("close", (code, signal) => {
      clearTimeout(runTimer);
      clearTimeout(killTimer);
      worker = undefined;
      killTimer = undefined;
      log("child_exited", { role: "worker", code, signal, durationMs: Math.round(performance.now() - started) });
      if (stopping) finish();
    });
    runTimer = setTimeout(() => {
      log("scheduler_worker_timeout", { timeoutMs: workerTimeoutMs });
      stopChild();
    }, workerTimeoutMs);
  }

  const interval = setInterval(tick, intervalMs);
  function stop(reason) {
    if (stopping) return;
    stopping = true;
    clearInterval(interval);
    log("shutdown_started", { reason });
    if (worker) stopChild();
    else finish();
  }

  const onTerm = () => stop("SIGTERM");
  const onInt = () => stop("SIGINT");
  process.on("SIGTERM", onTerm);
  process.on("SIGINT", onInt);
  stopSignal?.addEventListener("abort", onTerm, { once: true });
  try {
    tick();
    await finished;
    log("shutdown_finished", { exitCode: 0 });
    return 0;
  } finally {
    process.off("SIGTERM", onTerm);
    process.off("SIGINT", onInt);
    stopSignal?.removeEventListener("abort", onTerm);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.env.AUTH_SECRET || process.env.READINESS_TOKEN) {
    console.error("Worker startup refused web-only configuration");
    process.exitCode = 1;
  } else {
    process.exitCode = await supervise({
      workerScript: fileURLToPath(new URL("./operator/scripts/garmin-sync.mjs", import.meta.url)),
      schedulerEnabled: process.env.GARMIN_SCHEDULER_ENABLED === "true",
    });
  }
}
