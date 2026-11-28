import { redirect } from "next/navigation";
import { auth } from "../auth";
import { db } from "./db";
import { AccessError } from "./access-control";
import { sharedOperation } from "./shared-service";

export async function getActiveUser() {
  if (!process.env.AUTH_SECRET || !process.env.DATABASE_URL) return null;
  const session = await auth();
  if (!session?.user?.id || !Number.isInteger(session.user.sessionVersion)) return null;
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, displayName: true, email: true, role: true, isActive: true, mustChangePassword: true, sessionVersion: true },
  });
  if (!user?.isActive || user.sessionVersion !== session.user.sessionVersion) return null;
  return user;
}
export async function requireActiveUser(allowTemporaryPassword = false) {
  const user = await getActiveUser();
  if (!user) redirect("/login");
  if (user.mustChangePassword && !allowTemporaryPassword) redirect("/change-password");
  return user;
}
export async function requireSharedUser() {
  try {
    return await sharedOperation(async (_tx, scope) => scope);
  } catch (error) {
    if (!(error instanceof AccessError)) throw error;
    if (error.status === 401) redirect("/login");
    if (error.code === "PASSWORD_CHANGE_REQUIRED") redirect("/change-password");
    if (error.status === 403) redirect("/settings?access=denied");
    throw error;
  }
}
