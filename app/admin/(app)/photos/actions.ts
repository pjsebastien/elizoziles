"use server";

import { eq, desc, and, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, photos } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";
import { deleteImage } from "@/lib/cloudinary";

async function guard() {
  if (!(await isAuthenticated())) throw new Error("Non autorisé");
}

function refresh() {
  revalidatePath("/", "layout");
  revalidatePath("/admin/photos");
  revalidatePath("/admin/bibliotheque");
}

export async function updatePhotoAlt(formData: FormData) {
  await guard();
  await getDb()
    .update(photos)
    .set({ alt: String(formData.get("alt") || "") })
    .where(eq(photos.id, Number(formData.get("id"))));
  refresh();
}

/** Retire une photo du site : elle part en bibliothèque (réutilisable plus tard). */
export async function archivePhoto(formData: FormData) {
  await guard();
  await getDb()
    .update(photos)
    .set({ category: "library", roomId: null })
    .where(eq(photos.id, Number(formData.get("id"))));
  refresh();
}

/** Réutilise une photo de la bibliothèque en la réaffectant à un emplacement. */
export async function restorePhoto(formData: FormData) {
  await guard();
  const id = Number(formData.get("id"));
  const target = String(formData.get("target") || "gallery");
  let category = target;
  let roomId: number | null = null;
  if (target.startsWith("room:")) {
    category = "room";
    roomId = Number(target.slice(5));
  }
  const db = getDb();
  // Emplacements uniques (hero/life/intro) : on renvoie l'occupant actuel en bibliothèque
  // pour éviter les doublons et garantir que la nouvelle photo s'affiche bien.
  if (["hero", "life", "intro"].includes(category)) {
    await db
      .update(photos)
      .set({ category: "library", roomId: null })
      .where(and(eq(photos.category, category), ne(photos.id, id)));
  }
  const max = await db.select({ s: photos.sortOrder }).from(photos).orderBy(desc(photos.sortOrder)).limit(1);
  await db.update(photos).set({ category, roomId, sortOrder: (max[0]?.s ?? 0) + 1 }).where(eq(photos.id, id));
  refresh();
}

/** Supprime définitivement (depuis la bibliothèque) : image effacée de Cloudinary. */
export async function deletePhoto(formData: FormData) {
  await guard();
  const id = Number(formData.get("id"));
  const rows = await getDb().select().from(photos).where(eq(photos.id, id)).limit(1);
  const p = rows[0];
  if (p) {
    if (p.publicId) await deleteImage(p.publicId);
    await getDb().delete(photos).where(eq(photos.id, id));
  }
  refresh();
}
