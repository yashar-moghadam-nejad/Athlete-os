import type { Role } from "@prisma/client";
import { AsyncLocalStorage } from "node:async_hooks";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { usernamePattern } from "./lib/identity.mjs";
import { db } from "./lib/db";
import { allowLogin, withLoginCapacity } from "./lib/login-throttle";
import { countSecurityDenial, recordSecurityEvent } from "./lib/security-events";
import { dummyPasswordHash, verifyPassword } from "./lib/password";

const maxAge = 8 * 60 * 60;
const credentialsSchema = z.object({
  identifier: z.string().trim().toLowerCase().min(1).max(254),
  password: z.string().min(1).max(128),
});
type SessionIdentity = {
  id: string;
  sessionId: string;
  displayName: string;
  username: string;
  email: string;
  role: Role;
  mustChangePassword: boolean;
  sessionVersion: number;
};
type AuthRequest = { identity?: SessionIdentity; lookupFailed?: boolean; retired?: boolean; logoutFailed?: boolean };
const authRequest = new AsyncLocalStorage<AuthRequest>();

async function retireSession(userId: string, sessionId: string) {
  await db.$transaction(async tx => {
    const result = await tx.authSession.deleteMany({ where: { id: sessionId, userId } });
    if (result.count) await recordSecurityEvent(tx, "sign_out", userId);
  });
}

const nextAuth = NextAuth({
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge },
  providers: [Credentials({
    credentials: { identifier: { type: "text" }, email: { type: "email" }, password: { type: "password" } },
    async authorize(input, request) {
      const parsed = credentialsSchema.safeParse({ identifier: input.identifier || input.email, password: input.password });
      if (!parsed.success) { countSecurityDenial("credentials"); return null; }
      const { identifier, password } = parsed.data;
      return withLoginCapacity(async () => {
        const emailMatch = identifier.includes("@")
          ? (await db.$queryRaw<{ id: string }[]>`SELECT id FROM users WHERE lower(email) = ${identifier}`)[0]
          : undefined;
        const user = emailMatch ? await db.user.findUnique({ where: { id: emailMatch.id } })
          : usernamePattern.test(identifier) ? await db.user.findUnique({ where: { username: identifier } }) : null;
        if (!await allowLogin(user?.id, identifier, request.headers)) { countSecurityDenial("login_limit"); return null; }
        const passwordHash = user?.passwordHash ?? await dummyPasswordHash();
        const matches = await verifyPassword(passwordHash, password);
        if (!user || !user.isActive || !matches) { countSecurityDenial("credentials"); return null; }
        return { id: user.id, name: user.displayName, email: user.email, sessionVersion: user.sessionVersion };
      });
    },
  })],
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        const userId = user.id;
        const now = new Date();
        const expiresAt = new Date(+now + maxAge * 1000);
        const session = await db.$transaction(async tx => {
          await tx.authSession.deleteMany({ where: { expiresAt: { lte: now } } });
          await recordSecurityEvent(tx, "sign_in", userId);
          return tx.authSession.create({ data: { userId, expiresAt }, select: { id: true } });
        });
        token.sessionVersion = user.sessionVersion;
        token.sessionId = session.id;
        token.absoluteExpiry = +expiresAt;
        return token;
      }
      if (!token.sub || !token.sessionId || token.absoluteExpiry === undefined ||
        token.absoluteExpiry <= Date.now() || !Number.isInteger(token.sessionVersion)) return null;
      const request = authRequest.getStore();
      const [identity] = await db.$queryRaw<SessionIdentity[]>`
        SELECT u.id, s.id AS "sessionId", u.display_name AS "displayName", u.username, u.email, u.role,
          u.must_change_password AS "mustChangePassword", u.session_version AS "sessionVersion"
        FROM auth_sessions s JOIN users u ON u.id = s.user_id
        WHERE s.id = ${token.sessionId}::uuid AND s.user_id = ${token.sub}::uuid
          AND s.expires_at > now() AND u.is_active AND u.session_version = ${token.sessionVersion}
      `.catch(error => {
        if (request) request.lookupFailed = true;
        throw error;
      });
      if (request) request.identity = identity;
      return identity ? token : null;
    },
    session({ session, token }) {
      session.user.id = token.sub ?? "";
      session.user.sessionVersion = token.sessionVersion ?? -1;
      return { ...session, expires: new Date(token.absoluteExpiry ?? 0).toISOString() };
    },
  },
  events: {
    async signOut(event) {
      const request = authRequest.getStore();
      if (request?.retired || !("token" in event) || !event.token?.sessionId || !event.token.sub) return;
      try {
        await retireSession(event.token.sub, event.token.sessionId);
      } catch {
        // Auth.js otherwise clears cookies when a sign-out event fails.
        if (request) request.logoutFailed = true;
        console.error("Session retirement failed");
      }
    },
  },
  logger: {
    error(error) {
      // Expected denials are counted separately without a log entry per request.
      if (!("type" in error) || error.type !== "CredentialsSignin") console.error("Authentication request failed");
    },
    warn() { console.warn("Authentication configuration warning"); },
    debug() {},
  },
});

export const { signIn } = nextAuth;

export async function getSessionIdentity() {
  const request: { identity?: SessionIdentity } = {};
  return authRequest.run(request, async () => {
    const session = await nextAuth.auth();
    return session?.user?.id === request.identity?.id ? request.identity ?? null : null;
  });
}

export async function signOut(redirectTo: string) {
  const request: AuthRequest = {};
  return authRequest.run(request, async () => {
    await nextAuth.auth();
    if (request.lookupFailed) return false;
    try {
      if (request.identity) await retireSession(request.identity.id, request.identity.sessionId);
    } catch {
      console.error("Session retirement failed");
      return false;
    }
    request.retired = true;
    await nextAuth.signOut({ redirect: false, redirectTo });
    return true;
  });
}

export const handlers = {
  GET: nextAuth.handlers.GET,
  POST: (request: Parameters<typeof nextAuth.handlers.POST>[0]) =>
    authRequest.run({}, async () => {
      const response = await nextAuth.handlers.POST(request);
      if (authRequest.getStore()?.logoutFailed) {
        return Response.json({ error: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
      }
      if (new URL(request.url).pathname.endsWith("/signout") && response.headers.getSetCookie().some(
        cookie => /^(?:__Secure-)?authjs\.session-token(?:\.\d+)?=;/.test(cookie),
      )) {
        const headers = new Headers(response.headers);
        headers.set("Clear-Site-Data", '"cache"');
        return new Response(response.body, { status: response.status, headers });
      }
      return response;
    }),
};
