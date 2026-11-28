import type { Prisma, PrismaClient } from "@prisma/client";

export type SessionIdentity = Readonly<{ userId: string; sessionVersion: number }>;
export type SharedScope = Readonly<{ userId: string; athleteId: string; role: "ATHLETE" | "COACH" }>;
export type AccessStatus = 401 | 403 | 404 | 409 | 422;
export class AccessError extends Error {
  readonly status: AccessStatus;
  readonly code: string;
  constructor(status: AccessStatus, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
    this.name = "AccessError";
  }
}
const denied = () => new AccessError(403, "ACCESS_DENIED", "دسترسی به فضای مشترک فعال نیست.");
const invalidSession = () => new AccessError(401, "SESSION_INVALID", "لطفاً دوباره وارد شوید.");
const notFound = () => new AccessError(404, "NOT_FOUND", "رکورد موردنظر پیدا نشد.");
const conflict = () => new AccessError(409, "VERSION_CONFLICT", "اطلاعات تغییر کرده‌اند؛ صفحه را دوباره بارگذاری کنید.");
type Tx = Prisma.TransactionClient;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validIdentity(identity: SessionIdentity | null): asserts identity is SessionIdentity {
  if (!identity || !uuid.test(identity.userId) || !Number.isSafeInteger(identity.sessionVersion) || identity.sessionVersion < 0) throw invalidSession();
}
async function resolveProfile(tx: Tx, userId: string, role: SharedScope["role"]) {
  if (role === "ATHLETE") {
    const profile = await tx.athleteProfile.findUnique({ where: { userId }, select: { id: true } });
    return profile?.id ?? null;
  }
  const assignments = await tx.coachAssignment.findMany({ where: { coachUserId: userId, revokedAt: null, athlete: { user: { isActive: true, role: "ATHLETE" } } }, select: { athleteId: true }, take: 2 });
  return assignments.length === 1 ? assignments[0].athleteId : null;
}

/**
 * The identity must come from the verified server session, never request input.
 * All shared operations use one lock order: athlete profile, then actor user row.
 * Re-read permissions after waiting for the profile lock (PostgreSQL READ COMMITTED).
 * Do not perform external side effects or nest another shared transaction in callback.
 */
export async function withSharedScope<T>(
  database: PrismaClient,
  identity: SessionIdentity | null,
  operation: (tx: Tx, scope: SharedScope) => Promise<T>,
  athleteOnly = false,
): Promise<T> {
  validIdentity(identity);
  return database.$transaction(async tx => {
    const candidate = await tx.user.findUnique({ where: { id: identity.userId }, select: { role: true, isActive: true, sessionVersion: true, mustChangePassword: true } });
    if (!candidate?.isActive || candidate.sessionVersion !== identity.sessionVersion) throw invalidSession();
    if (candidate.mustChangePassword) throw new AccessError(403, "PASSWORD_CHANGE_REQUIRED", "ابتدا رمز موقت را تغییر دهید.");
    if (athleteOnly && candidate.role !== "ATHLETE") throw denied();
    const athleteId = await resolveProfile(tx, identity.userId, candidate.role);
    if (!athleteId) throw denied();
    const locked = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM athlete_profiles WHERE id = ${athleteId}::uuid FOR UPDATE`;
    if (locked.length !== 1) throw denied();
    const userLocks = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM users WHERE id = ${identity.userId}::uuid FOR SHARE`;
    if (userLocks.length !== 1) throw invalidSession();
    const current = await tx.user.findUnique({ where: { id: identity.userId }, select: { role: true, isActive: true, sessionVersion: true, mustChangePassword: true } });
    if (!current?.isActive || current.sessionVersion !== identity.sessionVersion) throw invalidSession();
    if (current.mustChangePassword) throw new AccessError(403, "PASSWORD_CHANGE_REQUIRED", "ابتدا رمز موقت را تغییر دهید.");
    if (current.role !== candidate.role || (athleteOnly && current.role !== "ATHLETE")) throw denied();
    if (await resolveProfile(tx, identity.userId, current.role) !== athleteId) throw denied();
    return operation(tx, Object.freeze({ userId: identity.userId, athleteId, role: current.role }));
  }, { isolationLevel: "ReadCommitted", maxWait: 5000, timeout: 15000 });
}

export type VersionedKind = "training" | "race";
export type VersionedKey = Readonly<{ id: string; athleteId: string; version: number }>;

export async function requireOwnedVersion(tx: Tx, scope: SharedScope, kind: VersionedKind, id: string, expectedVersion: number): Promise<VersionedKey> {
  if (!uuid.test(id) || !Number.isSafeInteger(expectedVersion) || expectedVersion < 0 || expectedVersion > 2147483646) {
    throw new AccessError(422, "INVALID_VERSION", "شناسه یا نسخه رکورد نامعتبر است.");
  }
  const where = { id, athleteId: scope.athleteId };
  const select = { id: true, athleteId: true, version: true } as const;
  const record = kind === "training" ? await tx.trainingSession.findFirst({ where, select }) : await tx.race.findFirst({ where, select });
  if (!record) throw notFound();
  if (record.version !== expectedVersion) throw conflict();
  return Object.freeze(record);
}

/** Use the scoped key from requireOwnedVersion in updateMany/deleteMany; increment version for edits. */
export function requireOneAffected(result: { count: number }): void {
  if (result.count !== 1) throw conflict();
}
