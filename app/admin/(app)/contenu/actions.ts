"use server";

import { eq, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, siteContent, faq } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";
import type { SaveState } from "@/lib/admin-types";

async function guard() {
  if (!(await isAuthenticated())) throw new Error("Non autorisé");
}

export async function saveContent(_prev: SaveState, formData: FormData): Promise<SaveState> {
  if (!(await isAuthenticated())) return { error: "Non autorisé" };
  const db = getDb();
  try {
    for (const [k, v] of formData.entries()) {
      if (!k.startsWith("content:")) continue;
      const key = k.slice("content:".length);
      await db.update(siteContent).set({ value: String(v) }).where(eq(siteContent.key, key));
    }
    revalidatePath("/", "layout");
    return { ok: true };
  } catch {
    return { error: "Une erreur est survenue." };
  }
}

export async function addFaq(formData: FormData) {
  await guard();
  const question = String(formData.get("question") || "").trim();
  const answer = String(formData.get("answer") || "").trim();
  if (!question || !answer) return;
  const db = getDb();
  const max = await db.select({ s: faq.sortOrder }).from(faq).orderBy(desc(faq.sortOrder)).limit(1);
  await db.insert(faq).values({ question, answer, sortOrder: (max[0]?.s ?? 0) + 1 });
  revalidatePath("/admin/contenu");
  revalidatePath("/", "layout");
}

export async function updateFaq(formData: FormData) {
  await guard();
  const id = Number(formData.get("id"));
  await getDb()
    .update(faq)
    .set({ question: String(formData.get("question") || ""), answer: String(formData.get("answer") || "") })
    .where(eq(faq.id, id));
  revalidatePath("/admin/contenu");
  revalidatePath("/", "layout");
}

export async function deleteFaq(formData: FormData) {
  await guard();
  await getDb().delete(faq).where(eq(faq.id, Number(formData.get("id"))));
  revalidatePath("/admin/contenu");
  revalidatePath("/", "layout");
}
