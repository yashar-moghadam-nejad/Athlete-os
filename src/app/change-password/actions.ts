"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signOut } from "../../auth";
import { db } from "../../lib/db";
import { consumeAttempt, hashPassword, verifyPassword } from "../../lib/password";
import { requireActiveUser } from "../../lib/session";

const schema = z.object({ current: z.string().min(1).max(128), password: z.string().min(12).max(128), confirm: z.string().min(12).max(128) })
  .refine(v => v.password === v.confirm && v.password !== v.current);

export async function changePassword(form: FormData) {
  const user = await requireActiveUser(true);
  const parsed = schema.safeParse({ current: form.get("current"), password: form.get("password"), confirm: form.get("confirm") });
  if (!parsed.success) redirect("/change-password?error=invalid");
  if (!await consumeAttempt("password-change:" + user.id, 8)) redirect("/change-password?error=limited");
  const stored = await db.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!stored || !await verifyPassword(stored.passwordHash, parsed.data.current)) redirect("/change-password?error=invalid");
  const passwordHash = await hashPassword(parsed.data.password);
  const updated = await db.user.updateMany({ where: { id: user.id, isActive: true, sessionVersion: user.sessionVersion }, data: {
    passwordHash, mustChangePassword: false, sessionVersion: { increment: 1 },
  } });
  if (updated.count !== 1) redirect("/login");
  await signOut({ redirectTo: "/login?changed=1" });
}
