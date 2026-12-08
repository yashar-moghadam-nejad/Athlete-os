import { Prisma } from "@prisma/client";
import { GarminError } from "./client.mjs";
import { monitorProviderShape } from "./provider-shape.mjs";
import { asObject, canonicalJson, dailyDatasets, date, decodeFit, decodeJson, extractFit,
  id, normalize, normalizeSleepMetadata, providerIds, requestFor, sampleRows, sha, shift, tehranDay } from "./adapters.mjs";

const parserVersion = "Garmin FIT SDK 21.223.0 / 1";
const parked = new Date("9999-12-31T00:00:00Z");
const online = subject => subject !== "history";
const repairPrefix = "repair:";
const repairJob = job => job.subject.startsWith(repairPrefix);
const taskKey = ({ athleteId, dataset, subject }) => ({ athleteId, dataset, subject });
const recordKey = ({ athleteId, dataset, sourceKey }) => ({ athleteId, dataset, sourceKey });
const hasValue = value => value !== null && value !== undefined;
const parseErrors = ["invalid_json", "invalid_shape"];
const retryable = new Set(["network", "upstream", "quota", "database_failure"]);
const missingAllowed = new Set([...dailyDatasets, "detail", "fit"]);

export function errorCode(error) {
  if (error instanceof GarminError) return error.code;
  if (error instanceof Prisma.PrismaClientKnownRequestError || error instanceof Prisma.PrismaClientUnknownRequestError ||
      error instanceof Prisma.PrismaClientInitializationError || error instanceof Prisma.PrismaClientValidationError ||
      error instanceof Prisma.PrismaClientRustPanicError) return "database_failure";
  return "worker_failure";
}

function availableJobs(athleteId, now) {
  return { athleteId, dueAt: { lte: now }, OR: [{ leaseUntil: null }, { leaseUntil: { lte: now } }] };
}

export function countDueJobs(db, athleteId) {
  return db.garminJob.count({ where: availableJobs(athleteId, new Date()) });
}

export async function initializeJobs(db, athleteId, historyStart) {
  const datasets = [...dailyDatasets, "catalog", "activity"];
  await db.garminJob.createMany({ skipDuplicates: true, data: [
    ...datasets.map(dataset => ({ athleteId, dataset })),
    ...datasets.filter(dataset => dataset !== "catalog" && (dataset === "activity" || historyStart))
      .map(dataset => ({ athleteId, dataset, subject: "history" })),
  ] });
}

export async function claim(db, athleteId) {
  // Locking the account briefly serializes lease grants and excludes disable/delete transactions.
  return db.$transaction(async tx => {
    const [connection] = await tx.$queryRaw`
      SELECT "enabled", "retryAt" FROM "garmin_connections" WHERE "athleteId" = ${athleteId}::uuid FOR UPDATE
    `;
    if (!connection?.enabled || connection.retryAt > new Date()) return null;
    const now = new Date();
    const active = await tx.garminJob.findMany({
      where: { athleteId, leaseUntil: { gt: now } }, distinct: ["dataset"], select: { dataset: true },
    });
    const job = await tx.garminJob.findFirst({
      where: { ...availableJobs(athleteId, now), dataset: { notIn: active.map(item => item.dataset) } },
      orderBy: [{ dueAt: "asc" }, { dataset: "asc" }, { subject: "asc" }],
    });
    if (!job) return null;
    return tx.garminJob.update({ where: { athleteId_dataset_subject: taskKey(job) },
      data: { fence: { increment: 1 }, leaseUntil: new Date(+now + 180_000) } });
  });
}

async function fenced(db, job, callback) {
  return db.$transaction(async tx => {
    const [connection] = await tx.$queryRaw`
      SELECT "enabled", "providerId" FROM "garmin_connections"
      WHERE "athleteId" = ${job.athleteId}::uuid FOR UPDATE
    `;
    const current = await tx.garminJob.findUnique({ where: { athleteId_dataset_subject: taskKey(job) } });
    if (!connection?.enabled || current?.fence !== job.fence || !(current.leaseUntil > new Date())) {
      throw new GarminError("lease_lost");
    }
    return callback(tx, connection);
  }, { timeout: 30_000 });
}

function initialCursor(job, config) {
  const end = shift(config.today, 1); // include accounts already on tomorrow's local date
  const overlapStart = shift(config.today, -config.overlap);
  const completed = date(job.cursor?.through) ? job.cursor.through : null;
  const catchUp = completed ? shift(completed, 1) : overlapStart;
  const incrementalStart = catchUp < overlapStart ? catchUp : overlapStart;
  if (job.dataset === "activity") {
    return { offset: 0, end, ...(online(job.subject) ? { start: incrementalStart } : {}) };
  }
  if (dailyDatasets.includes(job.dataset)) {
    const start = online(job.subject) ? incrementalStart : config.historyStart;
    if (!date(start) || start > end) throw new GarminError("history_configuration");
    return { day: start, end };
  }
  return {};
}

function progress(job, cursor, count, config, hash) {
  if (repairJob(job)) return { cursor, dueAt: parked };
  const next = new Date(Date.now() + config.interval * 60_000);
  if (job.dataset === "activity" && count > 0) {
    return { cursor: { ...cursor, offset: cursor.offset + count, pageHash: hash }, dueAt: new Date() };
  }
  if (cursor.day && cursor.day < cursor.end) {
    return { cursor: { ...cursor, day: shift(cursor.day, 1) }, dueAt: new Date() };
  }
  const recurring = job.subject === "history"
    ? job.dataset === "activity" ? new Date(Date.now() + 30 * 86_400_000) : parked
    : ["fit", "detail"].includes(job.dataset) ? parked : next;
  const completed = online(job.subject) && cursor.end ? { through: cursor.end } : Prisma.DbNull;
  return { cursor: completed, dueAt: recurring };
}

const incompleteSeries = new Set(["heartRateValues", "hrvReadings", "dailyNapDTOS", "splitSummaries"]);

function merge(old, incoming, complete = false) {
  // Key presence is required to correct a scalar. A missing/null value never erases a prior value.
  const result = { ...old };
  for (const [key, value] of Object.entries(incoming)) {
    if (!hasValue(value)) continue;
    const before = Object.hasOwn(result, key) ? result[key] : undefined;
    const merged = value && typeof value === "object" && !Array.isArray(value)
      ? merge(asObject(before), value, complete)
      : Array.isArray(value) && Array.isArray(before) &&
        (!complete && (!value.length || (incompleteSeries.has(key) && value.length < before.length))) ? before : value;
    Object.defineProperty(result, key, { value: merged, enumerable: true, writable: true, configurable: true });
  }
  return result;
}

async function persistSamples(tx, key, dataset, data) {
  if (!["heart", "sleep", "hrv", "fit", "detail"].includes(dataset)) return;
  await tx.garminSample.deleteMany({ where: key });
  const samples = sampleRows(dataset, data);
  if (samples.length > 300_000) throw new GarminError("sample_budget");
  for (let offset = 0; offset < samples.length; offset += 1000) {
    await tx.garminSample.createMany({ data: samples.slice(offset, offset + 1000).map(sample => ({ ...key, ...sample })) });
  }
}

async function persist(tx, job, row, hash, observedAt) {
  const key = recordKey({ ...job, sourceKey: row.sourceKey });
  const where = { athleteId_dataset_sourceKey: key };
  const existing = await tx.garminRecord.findUnique({ where });
  if (!existing) {
    await tx.garminRecord.create({ data: { ...key, ...row, sourceHash: hash, observedAt } });
    await persistSamples(tx, key, job.dataset, row.data);
    monitorProviderShape(job.dataset === "sleep_metadata" ? "sleep" : job.dataset,row.data);
    return "inserted";
  }
  const version = row.providerVersion;
  if ((existing.providerVersion && (!version || version < existing.providerVersion))
      || ((!version || +version === +existing.providerVersion) && existing.observedAt > observedAt)) {
    return "unchanged";
  }
  const updates = Object.fromEntries(Object.entries(row)
    .filter(([key, value]) => key !== "sourceKey" && key !== "data" && hasValue(value)));
  // A complete, versioned detail carrying an explicit null parent can detach a child.
  if (job.dataset === "detail" && version && Object.hasOwn(row.data, "parentId")) updates.parentId = row.parentId;
  if (job.dataset === "activity" && Object.hasOwn(row.data, "parentId")) updates.parentId = row.parentId;
  // Exact decoded FIT snapshots and recommendation snapshots must not mix
  // fields from different decoder/response versions. Originals remain archived.
  const data = ["fit", "sleep_metadata"].includes(job.dataset) ? row.data
    : merge(existing.data, row.data, Boolean(version && version > existing.providerVersion));
  const changed = canonicalJson(Buffer.from(JSON.stringify(existing.data))) !== canonicalJson(Buffer.from(JSON.stringify(data)))
    || Object.entries(updates).some(([key, value]) =>
      value instanceof Date ? +value !== +existing[key] : value !== existing[key]);
  await tx.garminRecord.update({ where, data: { ...updates, data, sourceHash: hash, observedAt } });
  if (changed) { await persistSamples(tx, key, job.dataset, data); monitorProviderShape(job.dataset === "sleep_metadata" ? "sleep" : job.dataset,data); }
  return changed ? "updated" : "unchanged";
}

async function queueDetails(tx, athleteId, activityId, observedAt) {
  for (const dataset of ["detail", "fit"]) {
    const key = { athleteId, dataset, subject: activityId };
    await tx.garminJob.createMany({ data: [key], skipDuplicates: true });
    const cutoff = new Date(+observedAt - (dataset === "fit" ? 7 : 1) * 86_400_000);
    await tx.garminJob.updateMany({ where: {
      ...key, attempts: 0, leaseUntil: null, dueAt: { gt: observedAt },
      OR: [{ lastSuccess: { lt: cutoff } }, { lastSuccess: null }],
    }, data: { dueAt: observedAt } });
  }
}

export async function saveFiles(tx, job, files, hash, observedAt) {
  const statuses = [];
  for (const file of files) {
    await tx.garminFile.createMany({ data: { hash: file.hash, bytes: file.bytes, length: file.bytes.length }, skipDuplicates: true });
    const link = { athleteId: job.athleteId, activityId: job.subject, hash: file.hash };
    const status = file.messages ? "decoded" : "decode_failed";
    await tx.garminFileLink.upsert({ where: { athleteId_activityId_hash: link },
      create: { ...link, parserVersion, status }, update: { parserVersion, status } });
    statuses.push(file.decodeError ?? status);
    if (file.messages) {
      // Preserve whole decoded message arrays and their original indices for deterministic replay.
      await persist(tx, job, { sourceKey: job.subject + ":" + file.hash, data: file.messages }, hash, observedAt);
    }
  }
  return statuses.includes("fit_decode_budget") ? "fit_decode_budget"
    : statuses.includes("fit_decode") || statuses.includes("decode_failed") ? "fit_decode" : statuses.length ? null : "no_fit";
}

function archiveKey(job, cursor) {
  if (job.dataset === "activity") return [cursor.start ?? "", cursor.end, cursor.offset].join(":");
  return cursor.day ?? job.subject;
}

export async function processJob(db, job, client, config, onStart = () => {}) {
  let cursor;
  let hash;
  try {
    cursor = job.cursor && !job.cursor.through ? job.cursor : initialCursor(job, config);
    onStart(cursor);
    if (!job.cursor || job.cursor.through) {
      // Persist the starting range before I/O so a crash or date rollover retries the same window.
      await fenced(db, job, tx => tx.garminJob.update({ where: { athleteId_dataset_subject: taskKey(job) },
        data: { cursor } }));
    }
    const observedAt = new Date();
    let bytes;
    try {
      bytes = await client.get(requestFor(job.dataset, job.subject, cursor), job.dataset);
    } catch (error) {
      if (!(error.code === "missing" && missingAllowed.has(job.dataset))) throw error;
    }
    const binary = job.dataset === "fit";
    let payload;
    let jsonError;
    if (bytes) {
      // Parse errors still archive exact response bytes for offline reprocessing.
      let semanticJson;
      if (!binary) {
        if (job.dataset === "hrv" && bytes.length === 0) {
          payload = null;
        } else {
          try {
            payload = decodeJson(bytes);
            semanticJson = canonicalJson(bytes);
          } catch (error) {
            payload = undefined;
            jsonError = error.code === "json_budget" ? error.code : "invalid_json";
          }
        }
      }
      hash = sha(semanticJson ?? bytes);
      await fenced(db, job, async (tx, connection) => {
        if (connection.providerId !== config.profileId ||
          providerIds(job.dataset, payload).some(value => value !== config.profileId)) {
          throw new GarminError("account_mismatch");
        }
        await tx.garminArchive.createMany({ skipDuplicates: true, data: {
          athleteId: job.athleteId, dataset: job.dataset, sourceKey: archiveKey(job, cursor),
          hash, bytes, fetchedAt: observedAt, payload: payload ?? Prisma.DbNull,
        } });
      });
    }
    let records = [];
    let sleepMetadata = [];
    let files = [];
    let fitError;
    if (bytes && binary) {
      try {
        files = extractFit(bytes).map(file => {
          try { return { ...file, messages: decodeFit(file.bytes) }; }
          catch (error) { return { ...file, decodeError: error.code === "fit_decode_budget" ? error.code : "fit_decode" }; }
        });
      } catch (error) {
        if (error.code === "fit_archive_size") throw error;
        fitError = "fit_archive";
      }
    } else if (bytes) {
      if (jsonError) throw new GarminError(jsonError);
      records = normalize(job.dataset, job.subject, cursor, payload);
      if (job.dataset === "sleep" && !records.length) sleepMetadata = normalizeSleepMetadata(cursor, payload);
      const recordLimit = job.dataset === "catalog" ? 1024 : job.dataset === "activity" ? 99 : 64;
      if (records.length > recordLimit) throw new GarminError("batch_budget");
      if (job.dataset === "detail" && records.some(row =>
        (asObject(row.data.metadataDTO).childIds?.length ?? 0) > 256)) throw new GarminError("batch_budget");
      if (job.dataset === "activity" && records.length && cursor.pageHash === hash) {
        throw new GarminError("pagination_stalled");
      }
    }
    return await fenced(db, job, async tx => {
      const counts = { inserted: 0, updated: 0, unchanged: 0 };
      for (const row of records) {
        counts[await persist(tx, job, row, hash, observedAt)]++;
        if (job.dataset === "activity") await queueDetails(tx, job.athleteId, row.sourceKey, observedAt);
        if (job.dataset === "detail") {
          const children = asObject(row.data.metadataDTO).childIds;
          if (Array.isArray(children)) {
            for (const child of children.map(id).filter(Boolean)) await queueDetails(tx, job.athleteId, child, observedAt);
          }
        }
      }
      // Keep metadata in the same fenced transaction, without creating a sleep
      // measurement, sample, job or public dataset. Session counters/status stay unchanged.
      for (const row of sleepMetadata) await persist(tx, { ...job, dataset: "sleep_metadata" }, row, hash, observedAt);
      const error = binary && bytes ? fitError ?? await saveFiles(tx, job, files, hash, observedAt) : null;
      await tx.garminRun.create({ data: { athleteId: job.athleteId, dataset: job.dataset, ...counts, error } });
      await tx.garminJob.update({ where: { athleteId_dataset_subject: taskKey(job) }, data: {
        ...(error === "fit_decode_budget" ? { cursor, dueAt: parked } : progress(job, cursor, records.length, config, hash)),
        attempts: 0, leaseUntil: null, lastError: error,
        ...(error ? {} : { lastSuccess: observedAt }),
      } });
      if (!error && !repairJob(job) && date(cursor.day)) {
        await tx.garminJob.updateMany({
          where: { athleteId: job.athleteId, dataset: job.dataset, subject: repairPrefix + cursor.day,
            lastError: { not: null } },
          data: { dueAt: parked, leaseUntil: null, fence: { increment: 1 }, lastError: null, lastSuccess: observedAt },
        });
      }
      return { ...counts, error, status: error ? "failed" : records.length || files.length ? "succeeded" : "no_data" };
    });
  } catch (error) {
    const code = errorCode(error);
    if (code === "lease_lost") return { error: code, status: "skipped" };
    const attempts = job.attempts + 1;
    const retry = retryable.has(code) && attempts < 5;
    const delay = 15_000 * 2 ** (attempts - 1) + Math.random() * 5_000;
    const dueAt = retry ? new Date(Math.max(Date.now() + delay, +(error.retryAt ?? 0))) : parked;
    const dailyParseError = hash && dailyDatasets.includes(job.dataset) && date(cursor?.day) && parseErrors.includes(code);
    const advance = dailyParseError && !repairJob(job);
    try {
      await fenced(db, job, async tx => {
        if (code === "quota") await tx.garminConnection.update({
          where: { athleteId: job.athleteId },
          data: { retryAt: new Date(Math.max(Date.now() + delay, +(error.retryAt ?? 0))), lastError: code },
        });
        await tx.garminRun.create({ data: { athleteId: job.athleteId, dataset: job.dataset, error: code } });
        if (advance) {
          // Retain a unique, independently retryable day and advance its parent in the same transaction.
          const key = { ...taskKey(job), subject: repairPrefix + cursor.day };
          const failedCursor = { day: cursor.day, end: cursor.day, failedHash: hash };
          await tx.garminJob.upsert({ where: { athleteId_dataset_subject: key },
            create: { ...key, cursor: failedCursor, dueAt: parked, lastError: code },
            update: { cursor: failedCursor, lastError: code },
          });
        }
        await tx.garminJob.update({ where: { athleteId_dataset_subject: taskKey(job) }, data: advance
          ? { ...progress(job, cursor, 0, config, hash), attempts: 0, leaseUntil: null, lastError: null }
          : { attempts, dueAt, leaseUntil: null, lastError: code,
              ...(dailyParseError ? { cursor: { ...cursor, failedHash: hash } } : {}) },
        });
      });
    } catch (failure) {
      if (failure.code === "lease_lost") return { error: "lease_lost", status: "skipped" };
      throw failure;
    }
    return { error: code, status: advance ? "deferred" : "failed" };
  }
}

export async function retryParseFailures(db, athleteId, { dryRun = false } = {}) {
  return db.$transaction(async tx => {
    const [connection] = await tx.$queryRaw`
      SELECT "enabled" FROM "garmin_connections" WHERE "athleteId" = ${athleteId}::uuid FOR UPDATE
    `;
    if (!connection?.enabled) throw new GarminError("connection_disabled");
    const now = new Date();
    const jobs = await tx.garminJob.findMany({ where: {
      athleteId, dataset: { in: dailyDatasets }, dueAt: { gte: parked }, lastError: { in: parseErrors },
      AND: [
        { OR: [{ leaseUntil: null }, { leaseUntil: { lte: now } }] },
        { OR: [{ subject: { in: ["", "history"] } }, { subject: { startsWith: repairPrefix } }] },
      ],
    }, orderBy: [{ dataset: "asc" }, { subject: "asc" }] });
    const affected = jobs.filter(job => date(job.cursor?.day));
    if (!dryRun && affected.length) {
      await tx.garminJob.updateMany({ where: { athleteId, OR: affected.map(({ dataset, subject }) => ({ dataset, subject })) },
        data: { dueAt: now, attempts: 0, fence: { increment: 1 }, leaseUntil: null } });
    }
    return affected.map(job => ({ dataset: job.dataset, day: job.cursor.day,
      kind: repairJob(job) ? "repair" : online(job.subject) ? "incremental" : "history", code: job.lastError }));
  });
}

export function configuration(env = process.env) {
  const overlap = Number(env.GARMIN_OVERLAP_DAYS || 7);
  const interval = Number(env.GARMIN_SYNC_INTERVAL_MINUTES || 60);
  const historyStart = env.GARMIN_HISTORY_START;
  const today = tehranDay();
  if (!id(env.GARMIN_PROFILE_ID) || (historyStart && (!date(historyStart) || historyStart > today)) ||
    !Number.isInteger(overlap) || overlap < 1 || overlap > 90 ||
    !Number.isInteger(interval) || interval < 15 || interval > 10_080) throw new GarminError("configuration");
  return { profileId: env.GARMIN_PROFILE_ID, historyStart, overlap, interval, today };
}

// Internal recovery primitive, deliberately not wired to HTTP, jobs or a CLI.
 // Replays only the latest archive for a separately authorized owner/request day.
export async function reprocessSleepMetadata(db, athleteId, day) {
  if (!date(day)) throw new GarminError("invalid_shape");
  return db.$transaction(async tx => {
    const [connection] = await tx.$queryRaw`
      SELECT "enabled", "providerId" FROM "garmin_connections"
      WHERE "athleteId" = ${athleteId}::uuid FOR UPDATE
    `;
    if (!connection?.enabled || !id(connection.providerId)) throw new GarminError("connection_disabled");
    // Ties between two distinct revisions cannot establish a latest snapshot.
    const candidates = await tx.garminArchive.findMany({
      where: { athleteId, dataset: "sleep", sourceKey: day },
      orderBy: [{ fetchedAt: "desc" }, { hash: "desc" }], take: 2,
      select: { hash: true, fetchedAt: true },
    });
    const [latest, previous] = candidates;
    if (!latest) return "no_archive";
    if (previous && +latest.fetchedAt === +previous.fetchedAt) return "ambiguous_revision";
    const key = recordKey({ athleteId, dataset: "sleep_metadata", sourceKey: day });
    const existing = await tx.garminRecord.findUnique({ where: { athleteId_dataset_sourceKey: key },
      select: { observedAt: true, sourceHash: true } });
    if (existing && +existing.observedAt >= +latest.fetchedAt) return "already_current";
    const [archive] = await tx.$queryRaw`
      SELECT CASE WHEN octet_length(bytes) <= 2097152 THEN bytes ELSE NULL END AS bytes
      FROM "garmin_archives" WHERE "athleteId" = ${athleteId}::uuid AND dataset = 'sleep'
      AND "sourceKey" = ${day} AND hash = ${latest.hash}
    `;
    if (!archive?.bytes) return "archive_budget_or_missing";
    const bytes = Buffer.from(archive.bytes);
    if (!bytes.length) return "no_metadata";
    const payload = decodeJson(bytes);
    if (sha(canonicalJson(bytes)) !== latest.hash) throw new GarminError("archive_integrity");
    if (providerIds("sleep", payload).some(value => value !== connection.providerId)) throw new GarminError("account_mismatch");
    const rows = normalizeSleepMetadata({ day }, payload);
    if (!rows.length) return "no_metadata";
    return persist(tx, { athleteId, dataset: "sleep_metadata" }, rows[0], latest.hash, latest.fetchedAt);
  }, { timeout: 30_000 });
}

export async function reprocessFit(db, athleteId, activityId) {
  const files = await db.garminFileLink.findMany({ where: { athleteId, activityId }, include: { file: true } });
  for (const link of files) {
    let messages;
    if (link.file.length !== link.file.bytes.length || sha(link.file.bytes) !== link.hash) throw new GarminError("fit_integrity");
    try { messages = decodeFit(link.file.bytes); } catch { /* retain original and mark decode failure */ }
    await db.$transaction(async tx => {
      await tx.$queryRaw`SELECT 1 FROM "garmin_connections" WHERE "athleteId" = ${athleteId}::uuid FOR UPDATE`;
      if (!await tx.garminFileLink.findUnique({ where: {
        athleteId_activityId_hash: { athleteId, activityId, hash: link.hash },
      } })) return;
      await saveFiles(tx, { athleteId, subject: activityId, dataset: "fit" },
        [{ bytes: link.file.bytes, hash: link.hash, messages }], link.hash, new Date());
    }, { timeout: 30_000 });
  }
  return files.length;
}

export async function validateAccount(client, config) {
  const parse = bytes => {
    try { return decodeJson(bytes); }
    catch { throw new GarminError("invalid_json"); }
  };
  const activity = await client.get(requestFor("activity", "", { offset: 0, end: shift(config.today, 1) }));
  let ids = providerIds("activity", parse(activity));
  if (!ids.length) {
    const daily = await client.get(requestFor("health", "", { day: config.today }));
    ids = providerIds("health", parse(daily));
  }
  if (ids.length !== 1 || ids[0] !== config.profileId) throw new GarminError("account_mismatch");
}
