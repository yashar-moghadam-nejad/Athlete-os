import { notFound, redirect } from "next/navigation";
import { analyticsAccess } from "../../../../../features/garmin/access";
import { activitySharePath, authFlowPath, safeShareReturnTo } from "../../../../../lib/activity-sharing";
import { getActiveUser } from "../../../../../lib/session";

export const dynamic = "force-dynamic";

// Outside the workspace layout so its default login redirect cannot discard the destination.
// This URL is a locator, not a credential or permission grant.
export default async function ShareActivityPage({ params }: { params: Promise<{ athleteId: string; id: string }> }) {
  const { athleteId, id } = await params;
  const target = safeShareReturnTo(activitySharePath(athleteId, id));
  if (!target) notFound();
  const user = await getActiveUser();
  if (!user) redirect(authFlowPath("/login", target));
  if (user.mustChangePassword) redirect(authFlowPath("/change-password", target));
  const access = await analyticsAccess();
  if (!access?.activities || access.athleteId !== athleteId) notFound();
  // The normal detail page rechecks the current grant and loads only scoped records.
  redirect("/activities/" + id);
}
