"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, notes } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";

async function guard() {
  if (!(await isAuthenticated())) throw new Error("Non autorisé");
}

export async function addNote(formData: FormData) {
  await guard();
  const text = String(formData.get("text") || "").trim();
  if (!text) return;
  await getDb().insert(notes).values({ text });
  revalidatePath("/admin/remarques");
}

export async function toggleNote(formData: FormData) {
  await guard();
  const id = Number(formData.get("id"));
  const done = formData.get("done") === "true";
  await getDb().update(notes).set({ done: !done }).where(eq(notes.id, id));
  revalidatePath("/admin/remarques");
}

export async function deleteNote(formData: FormData) {
  await guard();
  await getDb().delete(notes).where(eq(notes.id, Number(formData.get("id"))));
  revalidatePath("/admin/remarques");
}
