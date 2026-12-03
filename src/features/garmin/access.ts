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
