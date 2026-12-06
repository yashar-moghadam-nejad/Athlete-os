import type { Prisma } from "@prisma/client";

type SecurityAction =
  | "sign_in" | "sign_out" | "password_change" | "fit_download"
  | "coach_grant" | "coach_revoke" | "coach_sharing"
  | "viewer_assign" | "viewer_update" | "viewer_revoke" | "viewer_restore"
  | "garmin_enable" | "garmin_disable" | "garmin_retry" | "garmin_history" | "garmin_sync";

export async function recordSecurityEvent(tx: Prisma.TransactionClient, action: SecurityAction, actorId: string, subjectId?: string) {
  // IDs refer to local accounts only. No submitted strings or request metadata are accepted.
  await tx.securityEvent.create({ data: { action, actorId, subjectId }, select: { id: true } });
}

type Denial = "credentials" | "login_limit" | "login_capacity" | "fit_denied" | "access_denied";
let minute = Math.floor(Date.now() / 60_000);
let denials: Partial<Record<Denial, number>> = {};

export function countSecurityDenial(kind: Denial) {
  const now = Math.floor(Date.now() / 60_000);
  if (now !== minute) {
    // At most one summary per minute per web process. No identifiers or user input.
    if (Object.keys(denials).length) console.warn(JSON.stringify({
      event: "security_denials", minute: new Date(minute * 60_000).toISOString(), counts: denials,
    }));
    minute = now;
    denials = {};
  }
  denials[kind] = (denials[kind] ?? 0) + 1;
}
