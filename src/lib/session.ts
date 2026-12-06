import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "../auth";
import { db } from "./db";

// React deduplicates identity reads within a server render; each request reads current DB state.
export const getActiveUser = cache(async function getActiveUser() {
  if (!process.env.AUTH_SECRET || !process.env.DATABASE_URL) return null;
  const session = await auth();
  if (!session?.user?.id || !Number.isInteger(session.user.sessionVersion)) return null;
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, displayName: true, username: true, email: true, role: true, isActive: true, mustChangePassword: true, sessionVersion: true },
  });
  if (!user?.isActive || user.sessionVersion !== session.user.sessionVersion) return null;
  return user;
});
export async function requireActiveUser(allowTemporaryPassword = false) {
  const user = await getActiveUser();
  if (!user) redirect("/login");
  if (user.mustChangePassword && !allowTemporaryPassword) redirect("/change-password");
  return user;
}
export async function requireSharedUser() {
  const user = await requireActiveUser();
  const profile = user.role === "ATHLETE"
    ? await db.athleteProfile.findUnique({ where: { userId: user.id }, select: { id: true } })
    : user.role === "VIEWER"
      ? await db.viewerAssignment.findFirst({ where: { viewerUserId: user.id, revokedAt: null }, select: { athleteId: true } })
      : await db.coachAssignment.findFirst({
        where: { coachUserId: user.id, revokedAt: null }, select: { athleteId: true },
      });
  if (!profile) redirect("/settings?access=denied");
  return user;
}
