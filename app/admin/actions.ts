"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb, reservationRequests } from "@/lib/db";
import {
  getReservationById, getSettings, getRoomBySlug, getRoomById, getAcceptedBookings, getBlocksForRoom,
} from "@/lib/data";
import { checkAvailability, type BookingUnit } from "@/lib/availability";
import { todayISO } from "@/lib/dates";
import { isAuthenticated, clearSessionCookie } from "@/lib/auth";
import type { SaveState } from "@/lib/admin-types";
import {
  sendEmail,
  hostInfoFromSettings,
  emailGuestAccepted,
  emailGuestRefused,
  type ReqInfo,
} from "@/lib/email";

async function ensureAdmin() {
  if (!(await isAuthenticated())) throw new Error("Non autorisé");
}

function toReqInfo(r: Awaited<ReturnType<typeof getReservationById>>): ReqInfo {
  return {
    firstName: r!.firstName,
    lastName: r!.lastName,
    email: r!.email,
    phone: r!.phone,
    checkIn: r!.checkIn,
    checkOut: r!.checkOut,
    adults: r!.adults,
    children: r!.children,
    roomLabel: r!.roomLabel,
    specialRequest: r!.specialRequest,
  };
}

async function sendGuestEmail(
  r: NonNullable<Awaited<ReturnType<typeof getReservationById>>>,
  status: "accepted" | "refused",
  reason?: string
) {
  if (!r.email) return; // réservation manuelle sans e-mail : rien à envoyer
  try {
    const settings = await getSettings();
    const host = hostInfoFromSettings(settings, process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");
    const mail = status === "accepted" ? emailGuestAccepted(toReqInfo(r), host) : emailGuestRefused(toReqInfo(r), host, reason);
    // Si le client répond, sa réponse arrive sur l'adresse publique (Gmail d'Elise), pas sur l'adresse d'envoi technique.
    await sendEmail({ to: r.email, subject: mail.subject, html: mail.html, text: mail.text, replyTo: host.emailPublic });
  } catch {
    /* l'e-mail ne doit pas bloquer l'action */
  }
}

export async function acceptReservation(_prev: SaveState, formData: FormData): Promise<SaveState> {
  if (!(await isAuthenticated())) return { error: "Non autorisé" };
  const id = Number(formData.get("id"));
  const r = await getReservationById(id);
  if (!r) return { error: "Demande introuvable." };

  // Anti-surréservation : on revérifie la disponibilité au moment de confirmer.
  if (r.status !== "accepted" && r.roomId) {
    const room = await getRoomById(r.roomId);
    if (room) {
      const [bookings, blocks] = await Promise.all([getAcceptedBookings(room.id), getBlocksForRoom(room.id)]);
      const avail = checkAvailability(
        { bookingUnit: room.bookingUnit as BookingUnit, capacity: room.capacity },
        r.adults + r.children,
        r.checkIn,
        r.checkOut,
        bookings,
        blocks
      );
      if (!avail.available) {
        return { error: `Impossible d'accepter : ${avail.reason} Ces dates viennent d'être prises.` };
      }
    }
  }

  await getDb().update(reservationRequests).set({ status: "accepted" }).where(eq(reservationRequests.id, id));
  await sendGuestEmail(r, "accepted");
  revalidatePath("/admin");
  revalidatePath("/admin/calendrier");
  revalidatePath("/reservation");
  return { ok: true };
}

export async function refuseReservation(formData: FormData) {
  await ensureAdmin();
  const id = Number(formData.get("id"));
  const reason = String(formData.get("reason") || "").trim();
  const r = await getReservationById(id);
  if (!r) return;
  await getDb()
    .update(reservationRequests)
    .set({ status: "refused", adminNote: reason || r.adminNote })
    .where(eq(reservationRequests.id, id));
  await sendGuestEmail(r, "refused", reason);
  revalidatePath("/admin");
}

export async function reopenReservation(formData: FormData) {
  await ensureAdmin();
  await getDb()
    .update(reservationRequests)
    .set({ status: "pending" })
    .where(eq(reservationRequests.id, Number(formData.get("id"))));
  revalidatePath("/admin");
  revalidatePath("/admin/calendrier");
}

/** Supprime une réservation (ex : le client annule). Libère les dates. */
export async function deleteReservation(formData: FormData) {
  await ensureAdmin();
  await getDb().delete(reservationRequests).where(eq(reservationRequests.id, Number(formData.get("id"))));
  revalidatePath("/admin");
  revalidatePath("/admin/calendrier");
  revalidatePath("/reservation");
}

export async function logout() {
  await ensureAdmin();
  await clearSessionCookie();
  redirect("/admin/connexion");
}

/** Réservation prise hors du site (téléphone, WhatsApp, direct) : enregistrée confirmée. */
export async function addManualReservation(_prev: SaveState, formData: FormData): Promise<SaveState> {
  if (!(await isAuthenticated())) return { error: "Non autorisé" };

  const roomSlug = String(formData.get("roomSlug") || "");
  const checkIn = String(formData.get("checkIn") || "");
  const checkOut = String(formData.get("checkOut") || "");
  const firstName = String(formData.get("firstName") || "").trim();
  const lastName = String(formData.get("lastName") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const adults = Math.max(1, Number(formData.get("adults")) || 1);
  const children = Math.max(0, Number(formData.get("children")) || 0);
  const note = String(formData.get("note") || "").trim();

  const isoRe = /^\d{4}-\d{2}-\d{2}$/;
  if (!roomSlug || !isoRe.test(checkIn) || !isoRe.test(checkOut))
    return { error: "Hébergement et dates obligatoires." };
  if (checkOut <= checkIn) return { error: "La date de départ doit être après l'arrivée." };
  if (checkIn < todayISO()) return { error: "La date d'arrivée ne peut pas être dans le passé." };
  if (!firstName && !lastName) return { error: "Indiquez au moins un nom." };

  const room = await getRoomBySlug(roomSlug);
  if (!room) return { error: "Hébergement introuvable." };

  const total = adults + children;
  if (total > room.maxGuests)
    return { error: `${room.name} accueille au maximum ${room.maxGuests} personne(s).` };

  const [bookings, blocks] = await Promise.all([getAcceptedBookings(room.id), getBlocksForRoom(room.id)]);
  const avail = checkAvailability(
    { bookingUnit: room.bookingUnit as BookingUnit, capacity: room.capacity },
    total, checkIn, checkOut, bookings, blocks
  );
  if (!avail.available) return { error: `Impossible : ${avail.reason} (déjà réservé ou bloqué sur ces dates).` };

  try {
    await getDb().insert(reservationRequests).values({
      roomId: room.id,
      roomLabel: `${room.name}, ${room.subtitle}`,
      checkIn, checkOut,
      firstName: firstName || "(sans prénom)",
      lastName,
      email,
      phone,
      adults, children,
      specialRequest: note,
      status: "accepted",
      adminNote: "Ajout manuel",
    });
  } catch {
    return { error: "Une erreur est survenue à l'enregistrement." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/calendrier");
  revalidatePath("/reservation");
  return { ok: true };
}
