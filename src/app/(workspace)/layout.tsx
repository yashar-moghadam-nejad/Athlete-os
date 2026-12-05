import { analyticsAccess } from "../../features/garmin/access";
import type { ReactNode } from "react";
import { AppShell } from "../../components/app-shell";
import { requireActiveUser } from "../../lib/session";
export const dynamic = "force-dynamic";
export default async function WorkspaceLayout({ children }: { children: ReactNode }) {
  const user = await requireActiveUser();
  const access = await analyticsAccess();
  return <AppShell permissions={access ? {activities:access.activities,performance:access.activities,recovery:access.recovery,health:access.health} : {activities:false,performance:false,recovery:false,health:false}} accountLabel={user.role === "ATHLETE" ? "ورزشکار" : "مربی"}>{children}</AppShell>;
}
