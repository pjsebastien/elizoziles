"use server";

import { getDb, settings } from "@/lib/db";
import { isAuthenticated, verifyPassword, hashPassword } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { SaveState } from "@/lib/admin-types";

const KEYS = [
  "notification_email", "contact_email_public", "phone_fixe", "phone_mobile", "whatsapp",
  "address_street", "address_postal", "address_city", "address_region",
  "checkin_time", "checkout_time", "facebook_url", "instagram_url",
  "google_rating", "google_count", "google_url", "tripadvisor_rating", "tripadvisor_count", "tripadvisor_url",
  "tourist_tax", "deposit_rule",
  "hero_overlay", "hero_overlay_color",
];

export async function saveSettings(_prev: SaveState, formData: FormData): Promise<SaveState> {
  if (!(await isAuthenticated())) return { error: "Non autorisé" };
  const db = getDb();
  try {
    for (const key of KEYS) {
      if (!formData.has(key)) continue;
      const value = String(formData.get(key) ?? "").trim();
      await db
        .insert(settings)
        .values({ key, value })
        .onConflictDoUpdate({ target: settings.key, set: { value } });
    }
    revalidatePath("/", "layout");
    return { ok: true };
  } catch {
    return { error: "Une erreur est survenue à l'enregistrement." };
  }
}

/** Elise change elle-même son mot de passe (remplace celui d'origine, stocké chiffré en base). */
export async function changePassword(_prev: SaveState, formData: FormData): Promise<SaveState> {
  if (!(await isAuthenticated())) return { error: "Non autorisé" };
  const current = String(formData.get("current") || "");
  const next = String(formData.get("next") || "");
  const confirm = String(formData.get("confirm") || "");
  if (!(await verifyPassword(current))) return { error: "Le mot de passe actuel est incorrect." };
  if (next.length < 6) return { error: "Le nouveau mot de passe doit faire au moins 6 caractères." };
  if (next !== confirm) return { error: "Les deux nouveaux mots de passe ne sont pas identiques." };
  const hash = hashPassword(next);
  try {
    await getDb()
      .insert(settings)
      .values({ key: "admin_password_hash", value: hash })
      .onConflictDoUpdate({ target: settings.key, set: { value: hash } });
  } catch {
    return { error: "Une erreur est survenue à l'enregistrement." };
  }
  return { ok: true };
}
