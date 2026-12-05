"use server";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "../../auth";

export async function login(form: FormData) {
  if (!process.env.AUTH_SECRET || !process.env.DATABASE_URL) redirect("/login?error=unavailable");
  try {
    await signIn("credentials", { identifier: String(form.get("identifier") ?? form.get("email") ?? ""), password: String(form.get("password") ?? ""), redirectTo: "/dashboard" });
  } catch (error) {
    if (error instanceof AuthError) redirect("/login?error=invalid");
    throw error;
  }
}
