import { createHash } from "node:crypto";
import { Decoder, Stream } from "@garmin/fitsdk";
import { Unzip, UnzipInflate } from "fflate";
import { GarminError } from "./client.mjs";

export const dailyDatasets = ["health", "heart", "sleep", "hrv", "fitness"];
export const sha = bytes => createHash("sha256").update(bytes).digest("hex");
export const asObject = value => value && typeof value === "object" && !Array.isArray(value) ? value : {};
export const date = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(value + "T00:00:00Z");
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === value ? parsed : null;
};
export const shift = (value, days) => new Date(+date(value) + days * 86_400_000).toISOString().slice(0, 10);
export const tehranDay = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format();
export const id = value => /^\d+$/.test(String(value)) ? String(value) : null;
export const numeric = value => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;

export function decodeJson(bytes) {
  const text = bytes.toString("utf8");
  let depth = 0, entries = 0, inString = false;
  for (let i = 0; i < text.length; i++) {
    const character = text[i];
    if (inString) {
      if (character === "\\") i++;
      else if (character === '"') inString = false;
      continue;
    }
    if (character === '"') inString = true;
    if (character === "{" || character === "[") depth++;
    if (character === "}" || character === "]") depth--;
    if (character === "," || character === ":") entries++;
    if (depth > 64 || entries > 300_000) throw new GarminError("json_budget");
  }
  return JSON.parse(text, (_, value, context) =>
    typeof value === "number" && !Number.isSafeInteger(value) && /^-?\d+$/.test(context.source)
      ? context.source : typeof value === "number" && !Number.isFinite(value) ? context.source : value);
}

// Use exact decimal tokens for semantic identity, independent of IEEE-754 rounding.
function canonicalNumber(source) {
  if (source.length > 128) throw new GarminError("json_budget");
  const match = /^(-?)([0-9]+)(?:\.([0-9]+))?(?:[eE]([+-]?[0-9]+))?$/.exec(source);
  const fraction = match[3] ?? "";
  const digits = (match[2] + fraction).replace(/^0+/, "");
  if (!digits) return "0";
  const significant = digits.replace(/0+$/, "");
  const exponent = BigInt(match[4] ?? 0) - BigInt(fraction.length) + BigInt(digits.length - significant.length);
  return match[1] + significant + (exponent ? "e" + exponent : "");
}

export function canonicalJson(bytes) {
  const value = JSON.parse(bytes.toString("utf8"), (_, part, context) =>
    typeof part === "number" ? JSON.rawJSON(canonicalNumber(context.source)) : part);
  return JSON.stringify(value, (_, part) =>
    Object.keys(asObject(part)).length && !JSON.isRawJSON(part)
      ? Object.fromEntries(Object.keys(part).sort().map(key => [key, part[key]])) : part);
}

export const sportGroups = [
  ["running", /running|treadmill|track_running|run_/],
  ["cycling", /cycling|biking|bike|gravel|bmx/],
  ["swimming", /swimming|lap_swim|open_water/],
  ["multisport", /multi_sport|multisport|triathlon|duathlon|swimrun|transition/],
  ["gym", /strength|fitness|hiit|cardio|yoga|pilates|jump_rope|training|elliptical/],
  ["outdoor", /walking|hiking|climbing|mountaineer|golf/],
  ["winter", /skiing|snow|skating|ice/],
  ["water", /paddle|rowing|kayak|surf|sailing|canoe/],
  ["diving", /diving|dive|apnea|snorkeling/],
  ["team", /soccer|football|basketball|volleyball|hockey|rugby|baseball|lacrosse|cricket/],
  ["racket", /tennis|squash|padel|racket|pickleball|badminton/],
  ["motor", /motor|automotive/],
];
export const group = (...keys) => sportGroups.find(([, match]) => keys.some(key => match.test(key ?? "")))?.[0] ?? "other";

function endpoint(path, query) {
  return query ? path + "?" + new URLSearchParams(query) : path;
}

export function requestFor(dataset, subject, cursor) {
  const day = cursor.day;
  switch (dataset) {
    case "health": return endpoint("/usersummary-service/usersummary/daily", { calendarDate: day });
    case "heart": return endpoint("/wellness-service/wellness/dailyHeartRate", { date: day });
    case "sleep": return endpoint("/sleep-service/sleep/dailySleep", { date: day });
    case "hrv": return "/hrv-service/hrv/" + day;
    case "fitness": return "/metrics-service/metrics/maxmet/daily/" + day + "/" + day + "?sport=RUNNING&sport=CYCLING";
    case "catalog": return "/activity-service/activity/activityTypes/simple";
    case "activity": return endpoint("/activitylist-service/activities/search/activities", {
      start: cursor.offset, limit: 99, sortOrder: "asc", sortBy: "startLocal", excludeChildren: false,
      endDate: cursor.end, ...(cursor.start ? { startDate: cursor.start } : {}),
    });
    case "detail": return "/activity-service/activity/" + subject;
    case "fit": return "/download-service/files/activity/" + subject;
    default: throw new GarminError("unknown_dataset");
  }
}

function utc(value) {
  if (typeof value !== "string") return null;
  const parsed = new Date(/Z$|[+-]\d{2}:\d{2}$/.test(value) ? value : value.replace(" ", "T") + "Z");
  return Number.isFinite(+parsed) ? parsed : null;
}

function record(key, localDate, data, columns = {}) {
  if (typeof key !== "string" || !key || (localDate && !date(localDate))) throw new GarminError("invalid_shape");
  return { sourceKey: key, date: date(localDate), data, ...columns };
}

function activity(value, details) {
  const summary = details ? asObject(value.summaryDTO) : value;
  const type = asObject(details ? value.activityTypeDTO : value.activityType);
  const local = details ? summary.startTimeLocal : value.startTimeLocal;
  return record(id(value.activityId), typeof local === "string" ? local.slice(0, 10) : null, value, {
    occurredAt: utc(summary.startTimeGMT),
    providerVersion: details ? utc(asObject(value.metadataDTO).lastUpdateDate) : null,
    parentId: id(value.parentId),
    typeKey: typeof type.typeKey === "string" ? type.typeKey : null,
    groupKey: group(type.typeKey),
    duration: numeric(summary.duration), calories: numeric(summary.calories), distance: numeric(summary.distance),
  });
}

function heartColumns(data) {
  const descriptors = Array.isArray(data.heartRateValueDescriptors) ? data.heartRateValueDescriptors : [];
  const timestamp = descriptors.find(item => asObject(item).key === "timestamp")?.index;
  const heart = descriptors.find(item => asObject(item).key === "heartrate")?.index;
  return [timestamp, heart].every(index => Number.isInteger(index) && index >= 0) && timestamp !== heart
    ? { timestamp, heart } : null;
}

export function normalize(dataset, subject, cursor, input) {
  const value = asObject(input);
  const day = cursor.day;
  if (input === null || (Array.isArray(input) && !input.length)) return [];
  switch (dataset) {
    case "health":
      return [record(value.calendarDate, value.calendarDate, value)];
    case "heart": {
      const local = typeof value.calendarDate === "string" ? value.calendarDate : asObject(value.calendarDate).localDate;
      const { heartRateValues: samples, heartRateValueDescriptors: descriptors } = value;
      if (!date(local) || (samples != null && !Array.isArray(samples)) ||
          (descriptors != null && !Array.isArray(descriptors))) throw new GarminError("invalid_shape");
      const columns = heartColumns(value);
      if (samples?.some(sample => sample != null && (!columns || !Array.isArray(sample)))) {
        throw new GarminError("invalid_shape");
      }
      const summary = ["restingHeartRate", "maxHeartRate", "minHeartRate", "lastSevenDaysAvgRestingHeartRate"]
        .some(field => numeric(value[field]) !== null);
      const measured = columns && samples?.some(sample => sample != null &&
        instant(sample[columns.timestamp]) && numeric(sample[columns.heart]) !== null);
      if (!summary && !measured) return [];
      return [record(local, local, value)];
    }
    case "sleep": {
      if (value.id == null) {
        const emptySession = Object.hasOwn(value, "id") || (value.calendarDate === null && value.sleepTimeSeconds === null);
        const hasMetadata = ["sleepNeed", "nextSleepNeed", "sleepAlignment"]
          .some(field => value[field] && asObject(value[field]) === value[field]);
        const hasSession = ["sleepTimeSeconds", "sleepStartTimestampGMT", "sleepEndTimestampGMT",
          "sleepStartTimestampLocal", "sleepEndTimestampLocal", "deepSleepSeconds", "lightSleepSeconds",
          "remSleepSeconds", "awakeSleepSeconds"]
          .some(field => value[field] != null);
        if ((emptySession || hasMetadata) && !hasSession &&
            (value.calendarDate == null || date(value.calendarDate))) return [];
        throw new GarminError("invalid_shape");
      }
      return [record(id(value.id), value.calendarDate, value, {
        occurredAt: numeric(value.sleepStartTimestampGMT) ? new Date(value.sleepStartTimestampGMT) : null,
      })];
    }
    case "hrv": {
      if (input !== value || (value.hrvSummary != null && asObject(value.hrvSummary) !== value.hrvSummary) ||
          (value.hrvReadings != null && !Array.isArray(value.hrvReadings))) throw new GarminError("invalid_shape");
      const summary = asObject(value.hrvSummary);
      if (!Object.keys(summary).length && !value.hrvReadings?.length) return [];
      return [record(summary.calendarDate ?? day, summary.calendarDate ?? day, value)];
    }
    case "fitness": {
      if (!Array.isArray(input)) throw new GarminError("invalid_shape");
      return input.flatMap(item => ["generic", "cycling"].flatMap(sport => {
        const observation = asObject(asObject(item)[sport]);
        if (!observation.calendarDate) return [];
        return [record(sport + ":" + observation.calendarDate, observation.calendarDate, observation)];
      }));
    }
    case "catalog":
      if (!Array.isArray(input)) throw new GarminError("invalid_shape");
      return input.map(item => record(asObject(item).key, null, item));
    case "activity":
      if (!Array.isArray(input)) throw new GarminError("invalid_shape");
      return input.map(item => activity(asObject(item), false));
    case "detail":
      if (id(value.activityId) !== subject) throw new GarminError("invalid_shape");
      return [activity(value, true)];
    default: throw new GarminError("unknown_dataset");
  }
}

// A metadata-only response is not a measured sleep session. Use request day
// as its identity, not as the date of each nested recommendation.
export function normalizeSleepMetadata(cursor, input) {
  if (normalize("sleep", "", cursor, input).length) return [];
  const value = asObject(input);
  const fields = ["sleepNeed", "nextSleepNeed", "sleepAlignment"];
  const data = Object.fromEntries(fields.flatMap(key => {
    const item = asObject(value[key]);
    return Object.keys(item).length ? [[key, item]] : [];
  }));
  if (!Object.keys(data).length) return [];
  if (!date(cursor.day)) throw new GarminError("invalid_shape");
  return [record(cursor.day, cursor.day, data)];
}

export function providerIds(dataset, input) {
  const rows = Array.isArray(input) ? input : [input];
  const field = { health: "userProfileId", heart: "userProfilePK", sleep: "userProfilePK",
    hrv: "userProfilePk", activity: "ownerId", detail: "userProfileId" }[dataset];
  return field ? [...new Set(rows.map(row => id(asObject(row)[field])).filter(Boolean))] : [];
}

const maxFitBytes = 24 * 1024 * 1024;
const maxExpandedBytes = 48 * 1024 * 1024;
const maxFitMessages = 300_000;

export function extractFit(bytes) {
  if (bytes.length > maxFitBytes) throw new GarminError("fit_archive_size");
  if (Buffer.from(bytes.subarray(8, 12)).toString() === ".FIT") return [{ bytes, hash: sha(bytes) }];
  let expanded = 0;
  let entries = 0;
  let pending = 0;
  const files = [];
  const unzip = new Unzip(entry => {
    if (++entries > 32) throw new GarminError("fit_archive_size");
    if (!/\.fit$/i.test(entry.name)) return;
    if (entry.originalSize > maxFitBytes) throw new GarminError("fit_archive_size");
    const chunks = [];
    let length = 0;
    pending++;
    entry.ondata = (error, bytes, final) => {
      if (error) throw new GarminError("fit_archive");
      length += bytes.length;
      expanded += bytes.length;
      if (length > maxFitBytes || expanded > maxExpandedBytes) throw new GarminError("fit_archive_size");
      chunks.push(bytes);
      if (final) {
        if (entry.originalSize !== undefined && entry.originalSize !== length) throw new GarminError("fit_archive");
        const file = Buffer.concat(chunks, length);
        files.push({ bytes: new Uint8Array(file.buffer, file.byteOffset, file.byteLength), hash: sha(file) });
        pending--;
      }
    };
    entry.start();
  });
  unzip.register(UnzipInflate);
  // A small compressed chunk also bounds transient decompressor output before the callback.
  for (let offset = 0; offset < bytes.length; offset += 2048) {
    unzip.push(bytes.subarray(offset, offset + 2048), offset + 2048 >= bytes.length);
  }
  if (pending) throw new GarminError("fit_archive");
  return files;
}

export function decodeFit(bytes) {
  if (bytes.length > maxFitBytes) throw new GarminError("fit_decode_budget");
  const stream = Stream.fromBuffer(bytes);
  const decoder = new Decoder(stream);
  if (!decoder.checkIntegrity()) throw new GarminError("fit_decode");
  let messageCount = 0;
  const { messages, errors } = decoder.read({ mesgListener() {
    if (++messageCount > maxFitMessages) throw new GarminError("fit_decode_budget");
  }, applyScaleAndOffset: true, expandSubFields: true, includeUnknownData: true, mergeHeartRates: false });
  if (messageCount > maxFitMessages) throw new GarminError("fit_decode_budget");
  if (errors.length) throw new GarminError("fit_decode");
  return JSON.parse(JSON.stringify(messages, (_, value) => typeof value === "bigint" ? value.toString() : value));
}

function instant(value) {
  if (typeof value !== "number") return utc(value);
  const parsed = new Date(value);
  return Number.isFinite(+parsed) ? parsed : null;
}

export function sampleRows(dataset, data) {
  const values = (series, entries, measuredAt, scalar) =>
    (Array.isArray(entries) ? entries : []).flatMap((attributes, ordinal) => {
      if (attributes === null || attributes === undefined) return [];
      return [{ series, ordinal, occurredAt: instant(measuredAt(attributes)), value: numeric(scalar?.(attributes)), attributes }];
    });
  if (dataset === "heart") {
    const columns = heartColumns(data);
    if (!columns) return [];
    return values("heartRate", data.heartRateValues, sample => sample[columns.timestamp], sample => sample[columns.heart])
      .filter(sample => sample.occurredAt !== null);
  }
  if (dataset === "hrv") return values("hrv", data.hrvReadings, sample => sample.readingTimeGMT, sample => sample.hrvValue);
  if (dataset === "sleep") return values("nap", data.dailyNapDTOS, sample => sample.napStartTimestampGMT, sample => sample.napTimeSec);
  if (dataset === "fit") return Object.entries(data).flatMap(([series, entries]) =>
    values(series, entries, sample => sample.timestamp ?? sample.startTime));
  if (dataset === "detail") return values("split", data.splitSummaries, sample => sample.startTimeGMT, sample => sample.duration);
  return [];
}
