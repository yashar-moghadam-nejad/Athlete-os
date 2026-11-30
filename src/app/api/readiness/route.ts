import { db } from "../../../lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    if (!process.env.DATABASE_URL || !process.env.AUTH_SECRET) throw new Error();
    await db.$queryRaw`SELECT 1 FROM users LIMIT 1`;
    await db.$queryRaw`SELECT 1 FROM body_analyses LIMIT 1`;
    await db.$queryRaw`SELECT 1 FROM workout_plans LIMIT 1`;
    return Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
