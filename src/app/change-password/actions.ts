"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signOut } from "../../auth";
import { recordSecurityEvent } from "../../lib/security-events";
import { db } from "../../lib/db";
import { consumeAttempt, hashPassword, verifyPassword } from "../../lib/password";
import { getActiveUser } from "../../lib/session";
import { authFlowPath, safeShareReturnTo } from "../../lib/activity-sharing";

const schema = z.object({ current: z.string().min(1).max(128), password: z.string().min(12).max(128), confirm: z.string().min(12).max(128) })
  .refine(v => v.password === v.confirm && v.password !== v.current);

export async function changePassword(form: FormData) {
  const returnTo = safeShareReturnTo(form.get("returnTo"));
  const user = await getActiveUser();
  if (!user) redirect(authFlowPath("/login", returnTo));
  const parsed = schema.safeParse({ current: form.get("current"), password: form.get("password"), confirm: form.get("confirm") });
  if (!parsed.success) redirect(authFlowPath("/change-password", returnTo, { error: "invalid" }));
  if (!await consumeAttempt("password-change:" + user.id, 8)) redirect(authFlowPath("/change-password", returnTo, { error: "limited" }));
  const stored = await db.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!stored || !await verifyPassword(stored.passwordHash, parsed.data.current)) redirect(authFlowPath("/change-password", returnTo, { error: "invalid" }));
  const passwordHash = await hashPassword(parsed.data.password);
  const updated = await db.$transaction(async tx => {
    const result = await tx.user.updateMany({
      where: { id: user.id, isActive: true, sessionVersion: user.sessionVersion,
        sessions: { some: { id: user.sessionId, expiresAt: { gt: new Date() } } } },
      data: { passwordHash, mustChangePassword: false, sessionVersion: { increment: 1 } },
    });
    if (result.count) {
      await tx.authSession.deleteMany({ where: { userId: user.id } });
      await recordSecurityEvent(tx, "password_change", user.id);
    }
    return result.count;
  });
  if (updated !== 1) redirect(authFlowPath("/login", returnTo));
  const destination = authFlowPath("/login", returnTo, { changed: "1" });
  await signOut(destination);
  redirect(destination);
}
