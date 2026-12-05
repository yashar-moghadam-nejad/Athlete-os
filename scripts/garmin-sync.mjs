import { PrismaClient } from "@prisma/client";
import pg from "pg";
import { date, id } from "../src/features/garmin/adapters.mjs";
import { GarminClient, GarminError } from "../src/features/garmin/client.mjs";
import { claim, configuration, countDueJobs, errorCode, initializeJobs, processJob,
  reprocessFit, retryParseFailures, validateAccount } from "../src/features/garmin/worker.mjs";

const args = process.argv.slice(2);
const mode = !args.length ? "sync" : args[0] === "--retry-parse-failures" ? "retry_parse_failures" :
  args[0] === "--reprocess-fit" ? "reprocess_fit" : "invalid";
const datasets = new Set(["health", "heart", "sleep", "hrv", "fitness", "catalog", "activity", "detail", "fit"]);
const fatalJobErrors = new Set(["quota", "key_rejected", "unauthorized", "token_contract", "account_mismatch", "database_failure"]);
const started = performance.now();
const result = { jobs: 0, succeeded: 0, noData: 0, skipped: 0, failed: 0, deferred: 0, inserted: 0, updated: 0, unchanged: 0 };
const log = (event, fields = {}) => console.log(JSON.stringify({ at: new Date().toISOString(), event, ...fields }));
const duration = since => Math.round(performance.now() - since);
const db = new PrismaClient();
const lock = new pg.Client({ connectionString: process.env.DATABASE_URL });
let connected = false;
let lockLost = false;
let acquired = false;
let stopping = false;
let athleteId;
let remainingDue = null;
let reason;
lock.on("error", () => { lockLost = true; });

function requestShutdown() {
  if (stopping) return;
  stopping = true;
  log("worker_shutdown_requested");
}

if (mode === "sync") {
  process.on("SIGTERM", requestShutdown);
  process.on("SIGINT", requestShutdown);
}
log("worker_started", { mode });
try {
  if (mode === "invalid" || (mode === "retry_parse_failures" &&
      !(args.length === 1 || (args.length === 2 && args[1] === "--dry-run"))) ||
      (mode === "reprocess_fit" && (args.length !== 2 || !id(args[1])))) throw new GarminError("invalid_arguments");

  let config;
  if (mode === "sync") {
    if (!process.env.GARMIN_PERSONAL_API_KEY || process.env.GARMIN_TERMS_CONFIRMED !== "true") {
      throw new GarminError("disabled_or_terms_pending");
    }
    config = configuration();
  }
  log("configuration_validated", {
    mode,
    ...(config ? { intervalMinutes: config.interval, overlapDays: config.overlap, historicalSync: Boolean(config.historyStart) } : {}),
  });

  const profiles = await db.athleteProfile.findMany({ where: { user: { isActive: true, role: "ATHLETE" } }, take: 2 });
  if (profiles.length !== 1) throw new GarminError("single_athlete_required");
  athleteId = profiles[0].id;

  try {
    await lock.connect();
    connected = true;
    const { rows } = await lock.query("SELECT pg_try_advisory_lock(hashtextextended($1, 0)) AS acquired", ["garmin:" + athleteId]);
    acquired = rows[0].acquired;
  } catch {
    throw new GarminError("database_failure");
  }
  log("advisory_lock", { status: acquired ? "acquired" : "rejected" });
  if (!acquired) {
    reason = "advisory_lock_held";
    if (mode !== "sync") process.exitCode = 1;
  } else if (mode === "retry_parse_failures") {
    const dryRun = args[1] === "--dry-run";
    const affected = await retryParseFailures(db, athleteId, { dryRun });
    for (const job of affected) log("parse_retry", { status: dryRun ? "eligible" : "queued", ...job });
    log("parse_retry_summary", { dryRun, jobs: affected.length });
    reason = dryRun ? "dry_run_complete" : "requeue_complete";
  } else if (mode === "reprocess_fit") {
    log("fit_reprocessed", { files: await reprocessFit(db, athleteId, args[1]) });
    reason = "reprocess_complete";
  } else {
    reason = stopping ? "shutdown" : await sync(config);
    if (result.failed || result.deferred) process.exitCode = 1;
  }
} catch (error) {
  reason = errorCode(error);
  log("worker_failed", { code: reason });
  process.exitCode = 1;
} finally {
  if (acquired && reason !== "database_failure") {
    try { remainingDue = await countDueJobs(db, athleteId); }
    catch {
      log("due_job_count_failed", { code: "database_failure" });
      process.exitCode = 1;
    }
  }
  const closed = await Promise.allSettled([connected && lock.end(), db.$disconnect()]);
  if (closed.some(item => item.status === "rejected")) {
    log("worker_cleanup_failed", { code: "database_failure" });
    process.exitCode = 1;
  }
  log("worker_finished", { mode, reason, ...result, remainingDue, durationMs: duration(started), exitCode: process.exitCode || 0 });
}

function releaseClaim(job, client = db) {
  return client.garminJob.updateMany({
    where: { athleteId, dataset: job.dataset, subject: job.subject, fence: job.fence },
    data: { leaseUntil: null },
  });
}

async function sync(config) {
  const connection = await db.garminConnection.upsert({
    where: { athleteId }, create: { athleteId }, update: {},
  });
  if (!connection.enabled || connection.retryAt > new Date()) {
    const code = connection.enabled ? "retry_backoff" : "connection_disabled";
    log("account_validation", { status: "skipped", code });
    return code;
  }
  if (connection.providerId && connection.providerId !== config.profileId) {
    log("account_validation", { status: "failed", code: "account_mismatch" });
    throw new GarminError("account_mismatch");
  }
  const client = new GarminClient(process.env.GARMIN_PERSONAL_API_KEY);
  if (stopping) return "shutdown";
  await initializeJobs(db, athleteId, config.historyStart);
  if (stopping) return "shutdown";
  let job = await claim(db, athleteId);
  if (stopping) {
    if (job) await releaseClaim(job);
    return "shutdown";
  }
  if (!job) {
    log("account_validation", { status: "skipped", code: "no_due_jobs" });
    return "no_due_jobs";
  }

  const validationStarted = performance.now();
  log("account_validation", { status: "started" });
  try {
    await validateAccount(client, config);
  } catch (error) {
    const code = errorCode(error);
    log("account_validation", { status: "failed", code, durationMs: duration(validationStarted) });
    await db.$transaction(async tx => {
      await tx.garminConnection.update({ where: { athleteId }, data: {
        lastError: code,
        retryAt: new Date(Math.max(Date.now() + 60_000, +(error.retryAt ?? 0))),
      } });
      await releaseClaim(job, tx);
    });
    throw new GarminError(code);
  }

  const validated = await db.garminConnection.updateMany({
    where: { athleteId, enabled: true, OR: [{ providerId: null }, { providerId: config.profileId }] },
    data: { providerId: config.profileId, validatedAt: new Date(), lastError: null, retryAt: null },
  });
  if (!validated.count) {
    log("account_validation", { status: "failed", code: "disabled_or_account_mismatch", durationMs: duration(validationStarted) });
    throw new GarminError("disabled_or_account_mismatch");
  }
  log("account_validation", { status: "succeeded", durationMs: duration(validationStarted) });

  const end = performance.now() + 240_000;
  while (job) {
    if (stopping) {
      await releaseClaim(job);
      return "shutdown";
    }
    if (lockLost) throw new GarminError("advisory_lock_lost");
    const jobStarted = performance.now();
    const context = {
      dataset: datasets.has(job.dataset) ? job.dataset : "unknown",
      kind: job.subject === "" ? "incremental" : job.subject === "history" ? "history" :
        job.subject.startsWith("repair:") ? "repair" : "activity_item",
    };
    result.jobs++;
    let run;
    try {
      run = await processJob(db, job, client, config, cursor => {
        for (const field of ["day", "start", "end"]) if (date(cursor[field])) context[field] = cursor[field];
        if (Number.isSafeInteger(cursor.offset) && cursor.offset >= 0) context.offset = cursor.offset;
        log("job_started", context);
      });
    } catch (error) {
      run = { status: "failed", error: errorCode(error) };
    }
    result[run.status === "no_data" ? "noData" : run.status]++;
    const counts = { inserted: run.inserted ?? 0, updated: run.updated ?? 0, unchanged: run.unchanged ?? 0 };
    for (const key of Object.keys(counts)) result[key] += counts[key];
    log("job_finished", { ...context, status: run.status, code: run.error, ...counts, durationMs: duration(jobStarted) });
    if (fatalJobErrors.has(run.error)) return run.error;
    if (stopping) return "shutdown";
    if (performance.now() >= end) return "time_budget";
    if (result.jobs >= 120) return "job_budget";
    if (lockLost) throw new GarminError("advisory_lock_lost");
    job = await claim(db, athleteId);
  }
  return "no_due_jobs";
}
