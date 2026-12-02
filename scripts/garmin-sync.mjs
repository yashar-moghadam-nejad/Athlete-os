import { PrismaClient } from "@prisma/client";
import pg from "pg";
import { id } from "../src/features/garmin/adapters.mjs";
import { GarminClient, GarminError } from "../src/features/garmin/client.mjs";
import { claim, configuration, initializeJobs, processJob, reprocessFit, validateAccount } from "../src/features/garmin/worker.mjs";

const db = new PrismaClient();
const lock = new pg.Client({ connectionString: process.env.DATABASE_URL });
let connected = false;
try {
  const profiles = await db.athleteProfile.findMany({ where: { user: { isActive: true, role: "ATHLETE" } }, take: 2 });
  if (profiles.length !== 1) throw new GarminError("single_athlete_required");
  const athleteId = profiles[0].id;
  await lock.connect();
  connected = true;
  const { rows } = await lock.query("SELECT pg_try_advisory_lock(hashtextextended($1, 0)) AS acquired", ["garmin:" + athleteId]);
  if (rows[0].acquired) {
    if (process.argv[2] === "--reprocess-fit") {
      const activityId = id(process.argv[3]);
      if (!activityId) throw new GarminError("invalid_activity");
      console.log(JSON.stringify({ files: await reprocessFit(db, athleteId, activityId) }));
    } else {
      await sync(athleteId);
    }
  }
} catch (error) {
  console.error(error instanceof GarminError ? error.code : "garmin_worker_failed");
  process.exitCode = 1;
} finally {
  if (connected) await lock.end();
  await db.$disconnect();
}

async function sync(athleteId) {
  if (!process.env.GARMIN_PERSONAL_API_KEY || process.env.GARMIN_TERMS_CONFIRMED !== "true") {
    throw new GarminError("disabled_or_terms_pending");
  }
  const config = configuration();
  const connection = await db.garminConnection.upsert({
    where: { athleteId }, create: { athleteId }, update: {},
  });
  if (!connection.enabled || connection.retryAt > new Date()) return;
  if (connection.providerId && connection.providerId !== config.profileId) throw new GarminError("account_mismatch");
  const client = new GarminClient(process.env.GARMIN_PERSONAL_API_KEY);
  await initializeJobs(db, athleteId, config.historyStart);
  let job = await claim(db, athleteId);
  if (!job) return;
  try {
    await validateAccount(client, config);
  } catch (error) {
    const code = error instanceof GarminError ? error.code : "invalid_shape";
    await db.$transaction(async tx => {
      await tx.garminConnection.update({ where: { athleteId }, data: {
        lastError: code,
        retryAt: new Date(Math.max(Date.now() + 60_000, +(error.retryAt ?? 0))),
      } });
      await tx.garminJob.updateMany({ where: { athleteId, dataset: job.dataset, subject: job.subject, fence: job.fence },
        data: { leaseUntil: null } });
    });
    throw new GarminError(code);
  }
  const validated = await db.garminConnection.updateMany({
    where: { athleteId, enabled: true, OR: [{ providerId: null }, { providerId: config.profileId }] },
    data: { providerId: config.profileId, validatedAt: new Date(), lastError: null, retryAt: null },
  });
  if (!validated.count) throw new GarminError("disabled_or_account_mismatch");
  const end = Date.now() + 240_000;
  const result = { jobs: 0, errors: 0, inserted: 0, updated: 0, unchanged: 0 };
  while (job) {
    const run = await processJob(db, job, client, config);
    result.jobs++;
    if (run.error) result.errors++;
    for (const key of ["inserted", "updated", "unchanged"]) result[key] += run[key] ?? 0;
    if (["quota", "key_rejected", "unauthorized", "account_mismatch"].includes(run.error)
      || Date.now() >= end || result.jobs >= 120) break;
    job = await claim(db, athleteId);
  }
  console.log(JSON.stringify(result));
  if (result.errors) process.exitCode = 1;
}
