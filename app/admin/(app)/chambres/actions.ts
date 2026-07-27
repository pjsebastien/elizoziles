"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, rooms } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";
import type { SaveState } from "@/lib/admin-types";

function num(v: FormDataEntryValue | null): number | null {
  const s = String(v ?? "").trim();
  if (s === "") return null;
  const n = Number(s.replace(",", "."));
  return Number.isFinite(n) ? Math.round(n) : null;
}

export async function saveRoom(_prev: SaveState, formData: FormData): Promise<SaveState> {
  if (!(await isAuthenticated())) return { error: "Non autorisé" };
  const id = Number(formData.get("id"));
  try {
    const amenities = String(formData.get("amenities") || "")
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean);
    await getDb()
      .update(rooms)
      .set({
        name: String(formData.get("name") || "").trim(),
        subtitle: String(formData.get("subtitle") || "").trim(),
        bedInfo: String(formData.get("bedInfo") || "").trim(),
        view: String(formData.get("view") || "").trim(),
        capacity: Math.max(1, Number(formData.get("capacity")) || 1),
        maxGuests: Math.max(1, Number(formData.get("maxGuests")) || 1),
        priceNight1p: num(formData.get("priceNight1p")) ?? 0,
        priceNight2p: num(formData.get("priceNight2p")),
        priceWeek1p: num(formData.get("priceWeek1p")),
        priceWeek2p: num(formData.get("priceWeek2p")),
        priceMonth1p: num(formData.get("priceMonth1p")),
        priceMonth2p: num(formData.get("priceMonth2p")),
        shortDesc: String(formData.get("shortDesc") || "").trim(),
        description: String(formData.get("description") || "").trim(),
        amenities,
        active: formData.get("active") === "on",
      })
      .where(eq(rooms.id, id));
    revalidatePath("/", "layout");
    return { ok: true };
  } catch {
    return { error: "Une erreur est survenue." };
  }
}
