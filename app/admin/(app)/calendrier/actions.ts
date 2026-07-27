"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, blockedPeriods } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";

async function guard() {
  if (!(await isAuthenticated())) throw new Error("Non autorisé");
}

export async function addBlock(formData: FormData) {
  await guard();
  const roomIdRaw = formData.get("roomId");
  const roomId = roomIdRaw && roomIdRaw !== "all" ? Number(roomIdRaw) : null;
  let startDate = String(formData.get("startDate") || "");
  let endDate = String(formData.get("endDate") || "");
  const reason = String(formData.get("reason") || "").trim();
  if (!startDate || !endDate) return;
  if (endDate < startDate) [startDate, endDate] = [endDate, startDate];
  await getDb().insert(blockedPeriods).values({ roomId, startDate, endDate, reason });
  revalidatePath("/admin/calendrier");
  revalidatePath("/reservation");
}

export async function deleteBlock(formData: FormData) {
  await guard();
  await getDb().delete(blockedPeriods).where(eq(blockedPeriods.id, Number(formData.get("id"))));
  revalidatePath("/admin/calendrier");
  revalidatePath("/reservation");
}
