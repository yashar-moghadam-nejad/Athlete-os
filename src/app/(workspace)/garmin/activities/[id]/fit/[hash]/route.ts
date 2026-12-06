import { createHash } from "node:crypto";
import { getActiveUser } from "../../../../../../../lib/session";
import { db } from "../../../../../../../lib/db";
import { athleteProfile } from "../../../../../../../features/garmin/access";

import { countSecurityDenial, recordSecurityEvent } from "../../../../../../../lib/security-events";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
export async function GET(_request: Request, { params }: { params: Promise<{ id: string; hash: string }> }) {
  const user = await getActiveUser();
  if (!user || user.mustChangePassword) return denied(401);
  const profile = await athleteProfile(user);
  const { id, hash } = await params;
  if (!profile || !/^\d{1,20}$/.test(id) || !/^[a-f0-9]{64}$/.test(hash)) {
    return denied(404);
  }
  const link = await db.garminFileLink.findUnique({
    where: { athleteId_activityId_hash: { athleteId: profile.id, activityId: id, hash } },
    include: { file: true },
  });
  if (!link) return denied(404);
  if (link.file.bytes.length !== link.file.length || createHash("sha256").update(link.file.bytes).digest("hex") !== hash) {
    return new Response(null, { status: 500, headers });
  }
  await recordSecurityEvent(db, "fit_download", user.id);
  return new Response(new Uint8Array(link.file.bytes), { headers: {
    ...headers, "Content-Type": "application/octet-stream", "Content-Disposition": 'attachment; filename="garmin-' + id + '.fit"',
  } });
}

function denied(status: number) {
  countSecurityDenial("fit_denied");
  return new Response(null, { status, headers });
}
