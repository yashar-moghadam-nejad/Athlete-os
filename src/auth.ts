import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { usernamePattern } from "./lib/identity.mjs";
import { db } from "./lib/db";
import { consumeAttempt, dummyPasswordHash, verifyPassword } from "./lib/password";

const credentialsSchema = z.object({
  identifier: z.string().trim().toLowerCase().min(1).max(254),
  password: z.string().min(1).max(128),
});
export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  providers: [Credentials({
    credentials: { identifier: { type: "text" }, email: { type: "email" }, password: { type: "password" } },
    async authorize(input) {
      const parsed = credentialsSchema.safeParse({ identifier: input.identifier || input.email, password: input.password });
      if (!parsed.success) return null;
      if (!await consumeAttempt("global-login", 25)) return null;
      const { identifier } = parsed.data;
      const emailMatch = identifier.includes("@")
        ? (await db.$queryRaw<{ id: string }[]>`SELECT id FROM users WHERE lower(email) = lower(${identifier})`)[0]
        : undefined;
      const user = emailMatch ? await db.user.findUnique({ where: { id: emailMatch.id } })
        : usernamePattern.test(identifier) ? await db.user.findUnique({ where: { username: identifier } }) : null;
      const passwordHash = user?.passwordHash ?? await dummyPasswordHash();
      const matches = await verifyPassword(passwordHash, parsed.data.password);
      if (!user || !user.isActive || !matches) return null;
      return { id: user.id, name: user.displayName, email: user.email, sessionVersion: user.sessionVersion };
    },
  })],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.sessionVersion = user.sessionVersion;
      return token;
    },
    session({ session, token }) {
      session.user.id = token.sub ?? "";
      session.user.sessionVersion = token.sessionVersion ?? -1;
      return session;
    },
  },
  logger: {
    error() { console.error("Authentication request failed"); },
    warn() { console.warn("Authentication configuration warning"); },
    debug() {},
  },
});
