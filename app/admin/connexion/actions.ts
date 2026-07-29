"use server";

import { verifyPassword, setSessionCookie } from "@/lib/auth";
import { redirect } from "next/navigation";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const pw = String(formData.get("password") || "");
  if (!(await verifyPassword(pw))) {
    // Léger délai après échec : ralentit les tentatives par force brute.
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Mot de passe incorrect." };
  }
  await setSessionCookie();
  redirect("/admin");
}
