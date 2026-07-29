"use server";

import { getDb, settings } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";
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
