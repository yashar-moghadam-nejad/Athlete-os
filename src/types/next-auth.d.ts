import type { DefaultSession } from "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session { user: DefaultSession["user"] & { id: string; sessionVersion: number } }
  interface User { sessionVersion: number }
}
declare module "next-auth/jwt" {
  interface JWT { sessionVersion?: number; sessionId?: string; absoluteExpiry?: number }
}
