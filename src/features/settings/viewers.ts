import { recordSecurityEvent } from "../../lib/security-events";
import { z } from "zod";
import { DomainError, withScope, type Actor } from "../../lib/domain";
import { usernamePattern } from "../../lib/identity.mjs";
import { uuid, version } from "../../lib/validation";

export const viewerGrants = [
  ["shareActivities", "تمرینات و پیشرفت ورزشی"],
  ["shareHealth", "سلامت روزانه"],
  ["shareRecovery", "خواب و HRV"],
  ["shareBody", "آنالیز بدنی"],
  ["shareRaces", "مسابقات"],
] as const;

export function listViewers(actor: Actor) {
  return withScope(actor, (tx, { athleteId }) => tx.viewerAssignment.findMany({
    where: { athleteId }, orderBy: { viewer: { username: "asc" } },
    include: { viewer: { select: { username: true, isActive: true } } },
  }), true);
}

export function changeViewer(actor: Actor, form: FormData) {
  const operation = z.enum(["assign", "update", "revoke", "restore"]).parse(form.get("operation"));
  return withScope(actor, async (tx, { athleteId }) => {
    if (operation === "assign") {
      const username = z.string().trim().toLowerCase().regex(usernamePattern).parse(form.get("username"));
      const viewer = await tx.user.findUnique({ where: { username, role: "VIEWER", isActive: true },
        select: { id: true, viewerAssignment: { select: { viewerUserId: true } } } });
      if (!viewer || viewer.viewerAssignment) throw new DomainError("invalid");
      const result = await tx.viewerAssignment.createMany({ data: { viewerUserId: viewer.id, athleteId }, skipDuplicates: true });
      if (result.count !== 1) throw new DomainError("conflict");
      await recordSecurityEvent(tx, "viewer_assign", actor.id, viewer.id);
      return;
    }
    const viewerUserId = uuid.parse(form.get("viewerUserId"));
    const expected = version.parse(form.get("version"));
    const grants = Object.fromEntries(viewerGrants.map(([grant]) => [grant, operation === "update" && form.get(grant) === "on"]));
    const result = await tx.viewerAssignment.updateMany({
      where: { viewerUserId, athleteId, version: expected,
        revokedAt: operation === "restore" ? { not: null } : null,
        ...(operation !== "revoke" ? { viewer: { isActive: true, role: "VIEWER" } } : {}) },
      data: { ...grants, revokedAt: operation === "revoke" ? new Date() : null, version: { increment: 1 } },
    });
    if (result.count !== 1) throw new DomainError("conflict");
    await recordSecurityEvent(tx, `viewer_${operation}`, actor.id, viewerUserId);
  }, true);
}
