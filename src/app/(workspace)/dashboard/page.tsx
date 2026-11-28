import { requireSharedUser } from "../../../lib/session";
import { DashboardContent } from "../../../features/dashboard/dashboard-content";
export default async function DashboardPage() { await requireSharedUser(); return <DashboardContent/>; }
