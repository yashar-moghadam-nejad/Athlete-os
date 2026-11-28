import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as typeof globalThis & { athletePrisma?: PrismaClient };
export const db = globalForPrisma.athletePrisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.athletePrisma = db;
