import { notFound } from "next/navigation";
import { db } from "../../lib/db";
import { requireActiveUser } from "../../lib/session";

export async function athleteProfile(user: Awaited<ReturnType<typeof requireActiveUser>>) {
  if (user.role !== "ATHLETE") return null;
  return db.athleteProfile.findUnique({ where: { userId: user.id }, select: { id: true } });
}

export async function requireGarminAthlete() {
  const profile = await athleteProfile(await requireActiveUser());
  if (!profile) notFound();
  return profile.id;
}

export type AnalyticsArea = "activities" | "recovery" | "health";
export async function analyticsAccess() {
  const user = await requireActiveUser();
  if (user.role === "ATHLETE") {
    const profile = await athleteProfile(user);
    return profile ? { athleteId:profile.id, owner:true, activities:true, recovery:true, health:true } : null;
  }
  const assignment = await db.coachAssignment.findFirst({where:{coachUserId:user.id,revokedAt:null},select:{athleteId:true,shareActivities:true,shareRecovery:true,shareHealth:true}});
  return assignment ? {athleteId:assignment.athleteId,owner:false,activities:assignment.shareActivities,recovery:assignment.shareRecovery,health:assignment.shareHealth} : null;
}
export async function requireAnalytics(area: AnalyticsArea) {
  const access = await analyticsAccess();
  if (!access || !access[area]) notFound();
  return access;
}
