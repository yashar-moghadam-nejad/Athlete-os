import { PrismaClient } from "@prisma/client";
import { argon2id, hash } from "argon2";
import { readFileSync } from "node:fs";
import { z } from "zod";
import { usernamePattern } from "../src/lib/identity.mjs";

const account = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  username: z.string().trim().toLowerCase().regex(usernamePattern),
  displayName: z.string().trim().min(1).max(100),
  password: z.string().min(16).max(128),
}).strict();

const db = new PrismaClient();
try {
  const { password, ...identity } = account.parse(JSON.parse(readFileSync(0, "utf8")));
  const passwordHash = await hash(password, { type: argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
  await db.$transaction(async tx => {
    const viewer = await tx.user.create({ data: { ...identity, passwordHash, role: "VIEWER", mustChangePassword: true },
      select: { id: true } });
    await tx.securityEvent.create({ data: { action: "account_provision", subjectId: viewer.id } });
  });
  console.log("Viewer identity created. The athlete must assign and grant access.");
} catch {
  console.error("Viewer provisioning failed. Check input, identifier availability, and database access.");
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
