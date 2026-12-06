import { PrismaClient } from "@prisma/client";
import { argon2id, hash } from "argon2";
import { z } from "zod";
import { readFileSync } from "node:fs";

const account = z.object({ email: z.string().trim().toLowerCase().email().max(254), displayName: z.string().trim().min(1).max(100), password: z.string().min(16).max(128) }).strict();
const input = z.object({ athlete: account, coach: account }).strict().refine(x => x.athlete.email !== x.coach.email && x.athlete.password !== x.coach.password);
const db = new PrismaClient();
try {
  // Supply JSON via stdin from a secure operator-controlled source; never echo.
  const accounts = input.parse(JSON.parse(readFileSync(0, "utf8")));
  const passwordHash = async a => hash(a.password, { type: argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
  const [athleteHash, coachHash] = await Promise.all([passwordHash(accounts.athlete), passwordHash(accounts.coach)]);
  await db.$transaction(async tx => {
    // Serializes concurrent initial provisioning attempts, without allowing overwrite.
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(721384)::text`;
    if (await tx.user.count() !== 0) throw new Error("Already provisioned");
    const athlete = await tx.user.create({ data: { email: accounts.athlete.email, displayName: accounts.athlete.displayName, passwordHash: athleteHash, role: "ATHLETE", athleteProfile: { create: {} } }, include: { athleteProfile: true } });
    const coach = await tx.user.create({ data: { email: accounts.coach.email, displayName: accounts.coach.displayName, passwordHash: coachHash, role: "COACH" } });
    await tx.coachAssignment.create({ data: { athleteId: athlete.athleteProfile.id, coachUserId: coach.id } });
    await tx.securityEvent.createMany({ data: [athlete.id, coach.id].map(subjectId => ({ action: "account_provision", subjectId })) });
  });
  console.log("Initial accounts provisioned.");
} catch {
  console.error("Provisioning failed; verify input and confirm database has not been provisioned.");
  process.exitCode = 1;
} finally { await db.$disconnect(); }
