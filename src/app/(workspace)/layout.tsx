import type { ReactNode } from "react";
import { AppShell } from "../../components/app-shell";
import { requireActiveUser } from "../../lib/session";
export const dynamic = "force-dynamic";
export default async function WorkspaceLayout({ children }: { children: ReactNode }) {
  const user = await requireActiveUser();
  return <AppShell accountLabel={user.role === "ATHLETE" ? "ورزشکار" : user.role === "COACH" ? "مربی" : "مشاهده‌گر"}>{children}</AppShell>;
}
