import { db } from "../../../lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    if (!process.env.DATABASE_URL || !process.env.AUTH_SECRET) throw new Error();
    await db.$queryRaw`SELECT username FROM users LIMIT 1`;
    await db.$queryRaw`SELECT 1 FROM viewer_assignments LIMIT 1`;
    await db.$queryRaw`SELECT 1 FROM body_analyses LIMIT 1`;
    await db.$queryRaw`SELECT 1 FROM races LIMIT 1`;
    await db.$queryRaw`SELECT 1 FROM garmin_connections LIMIT 1`;
    const [legacy] = await db.$queryRaw<{removed:boolean}[]>`SELECT to_regclass('training_sessions') IS NULL AND to_regclass('workout_plans') IS NULL AS removed`;
    if (!legacy?.removed) throw new Error();
    return Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
