import { createHash, timingSafeEqual } from "node:crypto";
import { db } from "../../../lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const hash = (value: string) => createHash("sha256").update(value).digest();
const headers = { "Cache-Control": "no-store" };
let cached: { until: number; ready: boolean } | undefined;
let inFlight: Promise<boolean> | undefined;

async function checkDatabase() {
  const running = db.$transaction(async tx => {
    await tx.$executeRaw`SET LOCAL statement_timeout = '750ms'`;
    await tx.$queryRaw`SELECT 1`;
    return true;
  }, { maxWait: 500, timeout: 1000 }).catch(() => false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const result = await Promise.race([
    running,
    new Promise<boolean>(resolve => { timer = setTimeout(() => resolve(false), 1500); }),
  ]);
  clearTimeout(timer);
  cached = { ready: result, until: Date.now() + 5000 };
  // Keep the slot occupied if acquisition or transport outlasts the HTTP deadline.
  void running.finally(() => { inFlight = undefined; });
  return result;
}

export async function GET(request: Request) {
  const secret = process.env.READINESS_TOKEN;
  const provided = request.headers.get("authorization") ?? "";
  if (!secret || !timingSafeEqual(hash(provided), hash("Bearer " + secret))) {
    return Response.json({ status: "not_found" }, { status: 404, headers });
  }
  const ready = Boolean(process.env.DATABASE_URL && process.env.AUTH_SECRET) && (
    cached && cached.until > Date.now() ? cached.ready : await (inFlight ??= checkDatabase())
  );
  return Response.json({ status: ready ? "ok" : "unavailable" }, { status: ready ? 200 : 503, headers });
}
