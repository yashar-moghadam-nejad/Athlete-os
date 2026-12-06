"use server";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "../../auth";
import { authFlowPath, safeShareReturnTo } from "../../lib/activity-sharing";

export async function login(form: FormData) {
  const returnTo = safeShareReturnTo(form.get("returnTo"));
  if (!process.env.AUTH_SECRET || !process.env.DATABASE_URL) redirect(authFlowPath("/login", returnTo, { error: "unavailable" }));
  try {
    await signIn("credentials", { identifier: String(form.get("identifier") ?? form.get("email") ?? ""), password: String(form.get("password") ?? ""), redirectTo: returnTo ?? "/dashboard" });
  } catch (error) {
    if (error instanceof AuthError) redirect(authFlowPath("/login", returnTo, { error: "invalid" }));
    throw error;
  }
}
