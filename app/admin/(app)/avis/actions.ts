"use server";

import { eq, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, reviews } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";

async function guard() {
  if (!(await isAuthenticated())) throw new Error("Non autorisé");
}

function clampRating(v: FormDataEntryValue | null): number {
  return Math.min(5, Math.max(1, Number(v) || 5));
}

function refresh() {
  revalidatePath("/admin/avis");
  revalidatePath("/", "layout");
}

export async function addReview(formData: FormData) {
  await guard();
  const author = String(formData.get("author") || "").trim();
  const text = String(formData.get("text") || "").trim();
  if (!author || !text) return;
  const db = getDb();
  const max = await db.select({ s: reviews.sortOrder }).from(reviews).orderBy(desc(reviews.sortOrder)).limit(1);
  await db.insert(reviews).values({
    author,
    text,
    rating: clampRating(formData.get("rating")),
    source: String(formData.get("source") || "google"),
    relativeDate: String(formData.get("relativeDate") || "").trim(),
    sortOrder: (max[0]?.s ?? 0) + 1,
    featured: true,
  });
  refresh();
}

export async function updateReview(formData: FormData) {
  await guard();
  const id = Number(formData.get("id"));
  await getDb()
    .update(reviews)
    .set({
      author: String(formData.get("author") || ""),
      text: String(formData.get("text") || ""),
      rating: clampRating(formData.get("rating")),
      source: String(formData.get("source") || "google"),
      relativeDate: String(formData.get("relativeDate") || ""),
    })
    .where(eq(reviews.id, id));
  refresh();
}

export async function deleteReview(formData: FormData) {
  await guard();
  await getDb().delete(reviews).where(eq(reviews.id, Number(formData.get("id"))));
  refresh();
}

export async function toggleReview(formData: FormData) {
  await guard();
  const id = Number(formData.get("id"));
  const featured = formData.get("featured") === "true";
  await getDb().update(reviews).set({ featured: !featured }).where(eq(reviews.id, id));
  refresh();
}
