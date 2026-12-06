import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { countSecurityDenial } from "./security-events";
import { consumeAttempt } from "./password";

const maxConcurrentSignIns = 4;
// Next.js may bundle the login action and Auth.js route separately.
const runtime = globalThis as typeof globalThis & { athleteLoginCapacity?: { active: number } };
const capacity = runtime.athleteLoginCapacity ??= { active: 0 };

export async function withLoginCapacity<T>(attempt: () => Promise<T>) {
  if (capacity.active >= maxConcurrentSignIns) { countSecurityDenial("login_capacity"); return null; }
  capacity.active++;
  try {
    return await attempt();
  } finally {
    capacity.active--;
  }
}

function bucket(value: string) {
  // Fixed cardinality for untrusted identifiers and sources, with a secret salt.
  return createHmac("sha256", process.env.AUTH_SECRET ?? "").update(value).digest().readUInt16BE() % 4096;
}

function sourceAddress(headers: Headers) {
  if (process.env.AUTH_TRUST_CLIENT_IP !== "true") return null;
  // The trusted ingress must replace this with exactly one canonical address.
  const source = headers.get("x-real-ip");
  return source && isIP(source) ? source : null;
}

export async function allowLogin(userId: string | undefined, identifier: string, headers: Headers) {
  const principal = userId ?? "unknown:" + bucket(identifier);
  const source = sourceAddress(headers);
  if (userId && source && !await consumeAttempt("login-source:" + principal + ":" + bucket(source) % 64, 8)) return false;
  return consumeAttempt("login:" + principal, 12);
}
