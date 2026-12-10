import { spawn } from "node:child_process";
import { supervise } from "./container-start.mjs";

// PID 1 (under tini) owns the injected environment. Children receive only their role's keys.
const source = process.env;
const pick = names => Object.fromEntries(names.filter(name => source[name] !== undefined)
  .map(name => [name, source[name]]));
const base = ["NODE_ENV", "TZ", "PATH"];
const web = pick([...base, "AUTH_SECRET", "AUTH_URL", "AUTH_TRUST_HOST", "AUTH_TRUST_CLIENT_IP",
  "READINESS_TOKEN", "INTEGRATION_V2_LIVE_ENABLED", "GARMIN_SYNC_CONFIGURED", "GARMIN_SYNC_INTERVAL_MINUTES",
  "PORT", "HOSTNAME", "NEXT_TELEMETRY_DISABLED"]);
const worker = pick([...base, "GARMIN_SCHEDULER_ENABLED", "GARMIN_PERSONAL_API_KEY",
  "GARMIN_PROFILE_ID", "GARMIN_TERMS_CONFIRMED", "GARMIN_HISTORY_START",
  "GARMIN_OVERLAP_DAYS", "GARMIN_SYNC_INTERVAL_MINUTES"]);
web.DATABASE_URL = source.WEB_DATABASE_URL || source.DATABASE_URL;
worker.DATABASE_URL = source.WORKER_DATABASE_URL || source.DATABASE_URL;

if (process.getuid?.() !== 0 || !web.DATABASE_URL || !worker.DATABASE_URL || !web.AUTH_SECRET ||
    (source.GARMIN_SCHEDULER_ENABLED === "true" &&
      (!worker.GARMIN_PERSONAL_API_KEY || !worker.GARMIN_PROFILE_ID || worker.GARMIN_TERMS_CONFIRMED !== "true"))) {
  console.error("Single-container startup refused invalid identity or configuration");
  process.exitCode = 1;
} else {
  const abort = new AbortController();
  const webChild = spawn(process.execPath, ["/app/web-start.mjs"], {
    env: web, uid: 1000, gid: 1000, stdio: ["ignore", "inherit", "inherit"],
  });
  let stopping = false;
  let forceTimer;
  const stop = () => {
    if (stopping) return;
    stopping = true;
    abort.abort();
    webChild.kill("SIGTERM");
    forceTimer = setTimeout(() => webChild.kill("SIGKILL"), 35_000);
  };
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
  const webDone = new Promise(resolve => {
    webChild.once("error", error => { console.error("Web spawn failed:", error.code); stop(); resolve(1); });
    webChild.once("close", (code, signal) => {
      const expectedShutdown = stopping && signal !== "SIGKILL";
      stop();
      resolve(expectedShutdown ? 0 : code ?? (signal ? 1 : 0));
    });
  });
  const workerDone = supervise({
    workerScript: "/app/operator/scripts/garmin-sync.mjs",
    schedulerEnabled: source.GARMIN_SCHEDULER_ENABLED === "true",
    workerEnv: worker, workerUid: 1001, workerGid: 1001, stopSignal: abort.signal,
  });
  const webCode = await webDone;
  await workerDone;
  clearTimeout(forceTimer);
  process.exitCode = webCode;
}
