import { createHash } from "node:crypto";
import { getActiveUser } from "../../../../../../../lib/session";
import { db } from "../../../../../../../lib/db";
import { athleteProfile } from "../../../../../../../features/garmin/access";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
export async function GET(_request: Request, { params }: { params: Promise<{ id: string; hash: string }> }) {
  const user = await getActiveUser();
  if (!user || user.mustChangePassword) return new Response(null, { status: 401, headers });
  const profile = await athleteProfile(user);
  const { id, hash } = await params;
  if (!profile || !/^\d{1,20}$/.test(id) || !/^[a-f0-9]{64}$/.test(hash)) {
    return new Response(null, { status: 404, headers });
  }
  const link = await db.garminFileLink.findUnique({
    where: { athleteId_activityId_hash: { athleteId: profile.id, activityId: id, hash } },
    include: { file: true },
  });
  if (!link) return new Response(null, { status: 404, headers });
  if (link.file.bytes.length !== link.file.length || createHash("sha256").update(link.file.bytes).digest("hex") !== hash) {
    return new Response(null, { status: 500, headers });
  }
  return new Response(new Uint8Array(link.file.bytes), { headers: {
    ...headers, "Content-Type": "application/octet-stream", "Content-Disposition": 'attachment; filename="garmin-' + id + '.fit"',
  } });
}
