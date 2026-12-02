import type { ReactNode } from "react";
import { AppShell } from "../../components/app-shell";
import { requireActiveUser } from "../../lib/session";
export const dynamic = "force-dynamic";
export default async function WorkspaceLayout({ children }: { children: ReactNode }) {
  const user = await requireActiveUser();
  return <AppShell garmin={user.role === "ATHLETE"} accountLabel={user.role === "ATHLETE" ? "ورزشکار" : "مربی"}>{children}</AppShell>;
}
