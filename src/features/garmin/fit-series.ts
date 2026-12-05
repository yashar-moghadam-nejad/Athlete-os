import { at, type Value } from "./metrics.ts";

export function activitySeries(records: Value[], key: string) {
  return records.flatMap(row => {
    const timestamp = at(row, "timestamp");
    if (typeof timestamp !== "string") return [];
    const d = new Date(timestamp), scalar = at(row, key);
    const y = typeof scalar === "number" && Number.isFinite(scalar) ? scalar : null;
    return Number.isFinite(+d) ? [{ x: +d, y }] : [];
  }).sort((a, b) => a.x - b.x);
}
