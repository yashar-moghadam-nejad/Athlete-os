"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { DomainError, requireActor, withScope } from "../../lib/domain";
import { recordSecurityEvent } from "../../lib/security-events";

const operations = z.enum(["enable", "disable", "retry", "history", "sync"]);

export async function syncAction(form: FormData) {
  const actor = await requireActor().catch(error => {
    if (error instanceof DomainError && error.code === "login") redirect("/login");
    throw error;
  });
  if (actor.role !== "ATHLETE") notFound();
  const parsed = operations.safeParse(form.get("operation"));
  if (!parsed.success) redirect("/settings?garmin=invalid");
  const operation = parsed.data;
  const now = new Date();
  const result = await withScope(actor, async (tx, { athleteId }) => {
    await tx.garminConnection.upsert({ where: { athleteId }, update: {}, create: { athleteId }, select: { athleteId: true } });
    const [connection] = await tx.$queryRaw<{ enabled: boolean }[]>`
      SELECT "enabled" FROM "garmin_connections" WHERE "athleteId" = ${athleteId}::uuid FOR UPDATE
    `;
    if (operation === "disable" || operation === "enable") {
      const enabled = operation === "enable";
      await tx.garminConnection.update({ where: { athleteId }, data: { enabled }, select: { athleteId: true } });
      if (!enabled) await tx.garminJob.updateMany({ where: { athleteId, leaseUntil: { not: null } },
        data: { fence: { increment: 1 }, leaseUntil: null } });
      await recordSecurityEvent(tx, `garmin_${operation}`, actor.id);
      return enabled ? "enabled" : "disabled";
    }
    if (!connection.enabled) return "unavailable";
    await tx.garminJob.updateMany({ where: {
      athleteId, OR: [{ leaseUntil: null }, { leaseUntil: { lte: now } }],
      ...(
        operation === "retry" ? { lastError: { not: null }, dueAt: { gte: new Date("9999-12-31T00:00:00Z") } } :
        operation === "history" ? { subject: "history", AND: [{ OR: [
          { lastError: null }, { dueAt: { lte: now } }, { dueAt: { gte: new Date("9999-12-31T00:00:00Z") } },
        ] }] } : { subject: "", lastError: null }
      ),
    }, data: { dueAt: now, attempts: 0, fence: { increment: 1 }, leaseUntil: null } });
    await recordSecurityEvent(tx, `garmin_${operation}`, actor.id);
    return "queued";
  }, true).catch(error => {
    if (error instanceof DomainError && error.code === "denied") notFound();
    if (error instanceof DomainError && error.code === "login") redirect("/login");
    throw error;
  });
  redirect("/settings?garmin=" + result);
}
