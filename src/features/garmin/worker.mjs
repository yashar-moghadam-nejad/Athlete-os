import { Prisma } from "@prisma/client";
import { GarminError } from "./client.mjs";
import { asObject, canonicalJson, dailyDatasets, date, decodeFit, decodeJson, extractFit,
  id, normalize, providerIds, requestFor, sampleRows, sha, shift, tehranDay } from "./adapters.mjs";

const parserVersion = "Garmin FIT SDK 21.223.0 / 1";
const parked = new Date("9999-12-31T00:00:00Z");
const online = subject => subject !== "history";
const taskKey = ({ athleteId, dataset, subject }) => ({ athleteId, dataset, subject });
const recordKey = ({ athleteId, dataset, sourceKey }) => ({ athleteId, dataset, sourceKey });
const hasValue = value => value !== null && value !== undefined;
const retryable = new Set(["network", "upstream", "quota"]);
const missingAllowed = new Set([...dailyDatasets, "detail", "fit"]);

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
      where: { athleteId, dataset: { notIn: active.map(item => item.dataset) }, dueAt: { lte: now }, OR: [{ leaseUntil: null }, { leaseUntil: { lte: now } }] },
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
  const data = merge(existing.data, row.data, Boolean(version && version > existing.providerVersion));
  const changed = canonicalJson(Buffer.from(JSON.stringify(existing.data))) !== canonicalJson(Buffer.from(JSON.stringify(data)))
    || Object.entries(updates).some(([key, value]) =>
      value instanceof Date ? +value !== +existing[key] : value !== existing[key]);
  await tx.garminRecord.update({ where, data: { ...updates, data, sourceHash: hash, observedAt } });
  if (changed) await persistSamples(tx, key, job.dataset, data);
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
    statuses.push(status);
    if (file.messages) {
      // Preserve whole decoded message arrays and their original indices for deterministic replay.
      await persist(tx, job, { sourceKey: job.subject + ":" + file.hash, data: file.messages }, hash, observedAt);
    }
  }
  return statuses.includes("decode_failed") ? "fit_decode" : statuses.length ? null : "no_fit";
}

function archiveKey(job, cursor) {
  if (job.dataset === "activity") return [cursor.start ?? "", cursor.end, cursor.offset].join(":");
  return cursor.day ?? job.subject;
}

export async function processJob(db, job, client, config) {
  try {
    const cursor = job.cursor && !job.cursor.through ? job.cursor : initialCursor(job, config);
    if (!job.cursor || job.cursor.through) {
      // Persist the starting range before I/O so a crash or date rollover retries the same window.
      await fenced(db, job, tx => tx.garminJob.update({ where: { athleteId_dataset_subject: taskKey(job) },
        data: { cursor } }));
    }
    const observedAt = new Date();
    let bytes;
    try {
      bytes = await client.get(requestFor(job.dataset, job.subject, cursor));
    } catch (error) {
      if (!(error.code === "missing" && missingAllowed.has(job.dataset))) throw error;
    }
    const binary = job.dataset === "fit";
    let payload;
    let hash;
    if (bytes) {
      // Parse errors still archive exact response bytes for offline reprocessing.
      let semanticJson;
      if (!binary) {
        try {
          payload = decodeJson(bytes);
          semanticJson = canonicalJson(bytes);
        } catch { /* recorded as invalid_shape after archival */ }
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
    let files = [];
    let fitError;
    if (bytes && binary) {
      try {
        files = extractFit(bytes).map(file => {
          try { return { ...file, messages: decodeFit(file.bytes) }; }
          catch { return file; }
        });
      } catch { fitError = "fit_archive"; }
    } else if (bytes) {
      if (payload === undefined) throw new GarminError("invalid_shape");
      records = normalize(job.dataset, job.subject, cursor, payload);
      if (job.dataset === "activity" && records.length && cursor.pageHash === hash) {
        throw new GarminError("pagination_stalled");
      }
    }
    return fenced(db, job, async tx => {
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
      const error = binary && bytes ? fitError ?? await saveFiles(tx, job, files, hash, observedAt) : null;
      await tx.garminRun.create({ data: { athleteId: job.athleteId, dataset: job.dataset, ...counts, error } });
      await tx.garminJob.update({ where: { athleteId_dataset_subject: taskKey(job) }, data: {
        ...progress(job, cursor, records.length, config, hash),
        attempts: 0, leaseUntil: null, lastError: error,
        ...(error ? {} : { lastSuccess: observedAt }),
      } });
      return { ...counts, error };
    });
  } catch (error) {
    const code = error instanceof GarminError ? error.code : "storage_or_parser";
    if (code === "lease_lost") return { error: code };
    const attempts = job.attempts + 1;
    const retry = retryable.has(code) && attempts < 5;
    const delay = 15_000 * 2 ** (attempts - 1) + Math.random() * 5_000;
    const dueAt = retry ? new Date(Math.max(Date.now() + delay, +(error.retryAt ?? 0))) : parked;
    try {
      await fenced(db, job, async tx => {
        if (code === "quota") await tx.garminConnection.update({
          where: { athleteId: job.athleteId },
          data: { retryAt: new Date(Math.max(Date.now() + delay, +(error.retryAt ?? 0))), lastError: code },
        });
        await tx.garminRun.create({ data: { athleteId: job.athleteId, dataset: job.dataset, error: code } });
        await tx.garminJob.update({ where: { athleteId_dataset_subject: taskKey(job) }, data: {
          attempts, dueAt, leaseUntil: null, lastError: code,
        } });
      });
    } catch (failure) {
      if (failure.code !== "lease_lost") throw failure;
    }
    return { error: code };
  }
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
  const activity = await client.get(requestFor("activity", "", { offset: 0, end: shift(config.today, 1) }));
  let ids = providerIds("activity", decodeJson(activity));
  if (!ids.length) {
    const daily = await client.get(requestFor("health", "", { day: config.today }));
    ids = providerIds("health", decodeJson(daily));
  }
  if (ids.length !== 1 || ids[0] !== config.profileId) throw new GarminError("account_mismatch");
}
