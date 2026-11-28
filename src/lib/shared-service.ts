import { auth } from "../auth";
import { db } from "./db";
import { withSharedScope, type SessionIdentity } from "./access-control";

export async function getSessionIdentity(): Promise<SessionIdentity | null> {
  if (!process.env.AUTH_SECRET || !process.env.DATABASE_URL) return null;
  const session = await auth();
  if (!session?.user?.id || !Number.isSafeInteger(session.user.sessionVersion)) return null;
  return { userId: session.user.id, sessionVersion: session.user.sessionVersion };
}

/** Server-only entry point: no caller-supplied role, athlete ID, or session identity. */
export async function sharedOperation<T>(operation: Parameters<typeof withSharedScope<T>>[2]): Promise<T> {
  return withSharedScope(db, await getSessionIdentity(), operation);
}
export async function athleteOperation<T>(operation: Parameters<typeof withSharedScope<T>>[2]): Promise<T> {
  return withSharedScope(db, await getSessionIdentity(), operation, true);
}
