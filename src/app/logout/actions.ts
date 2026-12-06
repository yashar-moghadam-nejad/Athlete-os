"use server";

import { redirect } from "next/navigation";
import { signOut } from "../../auth";

export async function logout() {
  const revoked = await signOut("/login");
  redirect(revoked ? "/login?signedOut=1" : "/login?error=logout");
}
