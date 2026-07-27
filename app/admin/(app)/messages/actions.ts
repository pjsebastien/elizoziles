"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, contactMessages } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";

async function guard() {
  if (!(await isAuthenticated())) throw new Error("Non autorisé");
}

export async function toggleRead(formData: FormData) {
  await guard();
  const id = Number(formData.get("id"));
  const read = formData.get("read") === "true";
  await getDb().update(contactMessages).set({ read: !read }).where(eq(contactMessages.id, id));
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

export async function deleteMessage(formData: FormData) {
  await guard();
  await getDb().delete(contactMessages).where(eq(contactMessages.id, Number(formData.get("id"))));
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}
