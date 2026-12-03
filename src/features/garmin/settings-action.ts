"use server";

import { redirect } from "next/navigation";
import { db } from "../../lib/db";
import { requireGarminAthlete } from "./access";

export async function syncAction(form: FormData) {
  const athleteId = await requireGarminAthlete();
  const operation = form.get("operation");
  const now = new Date();
  const result = await db.$transaction(async tx => {
    await tx.garminConnection.upsert({ where: { athleteId }, update: {}, create: { athleteId } });
    const [connection] = await tx.$queryRaw<{ enabled: boolean }[]>`
      SELECT "enabled" FROM "garmin_connections" WHERE "athleteId" = ${athleteId}::uuid FOR UPDATE
    `;
    if (operation === "disable" || operation === "enable") {
      const enabled = operation === "enable";
      await tx.garminConnection.update({ where: { athleteId }, data: { enabled } });
      if (!enabled) await tx.garminJob.updateMany({ where: { athleteId, leaseUntil: { not: null } },
        data: { fence: { increment: 1 }, leaseUntil: null } });
      return enabled ? "enabled" : "disabled";
    }
    if (!connection.enabled) return "unavailable";
    if (operation !== "retry" && operation !== "history" && operation !== "sync") return "invalid";
    await tx.garminJob.updateMany({ where: {
      athleteId, OR: [{ leaseUntil: null }, { leaseUntil: { lte: now } }],
      ...(
        operation === "retry" ? { lastError: { not: null }, dueAt: { gte: new Date("9999-12-31T00:00:00Z") } } :
        operation === "history" ? { subject: "history", AND: [{ OR: [
          { lastError: null }, { dueAt: { lte: now } }, { dueAt: { gte: new Date("9999-12-31T00:00:00Z") } },
        ] }] } : { subject: "", lastError: null }
      ),
    }, data: { dueAt: now, attempts: 0, fence: { increment: 1 }, leaseUntil: null } });
    return "queued";
  });
  redirect("/settings?garmin=" + result);
}
