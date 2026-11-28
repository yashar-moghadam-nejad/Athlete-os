import { argon2id, hash, verify } from "argon2";
import { db } from "./db";

export function hashPassword(password: string) {
  return hash(password, { type: argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
}
export async function verifyPassword(encoded: string, password: string) {
  try { return await verify(encoded, password); } catch { return false; }
}

let dummy: Promise<string> | undefined;
export function dummyPasswordHash() {
  dummy ??= hashPassword("athlete-os-non-account-dummy");
  return dummy;
}

// Atomic fixed window, bounded keys (global login or existing account ID only).
// Deliberately global for two accounts; no untrusted forwarded-IP dependency.
export async function consumeAttempt(key: string, limit: number) {
  const rows = await db.$queryRaw<{ attempts: number }[]>`
    INSERT INTO login_throttle (key, window_start, attempts) VALUES (${key}, now(), 1)
    ON CONFLICT (key) DO UPDATE SET
      attempts = CASE WHEN login_throttle.window_start <= now() - interval '5 minutes'
        THEN 1 ELSE LEAST(login_throttle.attempts + 1, 1000000) END,
      window_start = CASE WHEN login_throttle.window_start <= now() - interval '5 minutes'
        THEN now() ELSE login_throttle.window_start END
    RETURNING attempts
  `;
  return rows[0].attempts <= limit;
}
