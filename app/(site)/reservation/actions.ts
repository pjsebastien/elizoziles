"use server";

import { getDb, reservationRequests } from "@/lib/db";
import {
  getRoomBySlug,
  getAcceptedBookings,
  getBlocksForRoom,
  getSettings,
} from "@/lib/data";
import { checkAvailability, type BookingUnit } from "@/lib/availability";
import { reservationSchema } from "@/lib/validation";
import { diffNights, todayISO } from "@/lib/dates";
import {
  sendEmail,
  parseRecipients,
  hostInfoFromSettings,
  emailOwnerNewRequest,
  emailGuestReceived,
  type ReqInfo,
} from "@/lib/email";

export type ReservationState = {
  status: "idle" | "success" | "error" | "unavailable";
  message?: string;
};

export async function submitReservation(
  _prev: ReservationState,
  formData: FormData
): Promise<ReservationState> {
  // Anti-robots : le champ piège doit rester vide.
  if ((formData.get("website") as string)?.length) {
    return { status: "success" }; // on fait comme si (silencieux)
  }
  // Piège temporel : un formulaire rempli en moins de 2,5 s = robot.
  const ts = Number(formData.get("ts"));
  if (ts && Date.now() - ts < 2500) return { status: "success" };

  const parsed = reservationSchema.safeParse({
    roomSlug: formData.get("roomSlug"),
    checkIn: formData.get("checkIn"),
    checkOut: formData.get("checkOut"),
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    adults: formData.get("adults"),
    children: formData.get("children"),
    specialRequest: formData.get("specialRequest") || "",
  });

  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message || "Formulaire incomplet.";
    return { status: "error", message: first };
  }
  const d = parsed.data;

  if (formData.get("consent") !== "on") {
    return { status: "error", message: "Merci d'accepter la politique de confidentialité." };
  }
  if (d.checkOut <= d.checkIn) {
    return { status: "error", message: "La date de départ doit être après la date d'arrivée." };
  }
  if (d.checkIn < todayISO()) {
    return { status: "error", message: "La date d'arrivée ne peut pas être dans le passé." };
  }

  const room = await getRoomBySlug(d.roomSlug);
  if (!room || !room.active) {
    return { status: "error", message: "Cet hébergement n'est plus disponible." };
  }

  const totalGuests = d.adults + d.children;
  if (totalGuests > room.maxGuests) {
    return {
      status: "error",
      message: `${room.name} accueille au maximum ${room.maxGuests} personne${room.maxGuests > 1 ? "s" : ""}.`,
    };
  }

  // Vérification de disponibilité côté serveur (source de vérité).
  const [bookings, blocks] = await Promise.all([
    getAcceptedBookings(room.id),
    getBlocksForRoom(room.id),
  ]);
  const avail = checkAvailability(
    { bookingUnit: room.bookingUnit as BookingUnit, capacity: room.capacity },
    totalGuests,
    d.checkIn,
    d.checkOut,
    bookings,
    blocks
  );
  if (!avail.available) {
    return {
      status: "unavailable",
      message: avail.reason || "Ces dates ne sont plus disponibles.",
    };
  }

  const roomLabel = `${room.name}, ${room.subtitle}`;

  // Enregistrement de la demande (statut "pending").
  try {
    await getDb().insert(reservationRequests).values({
      roomId: room.id,
      roomLabel,
      checkIn: d.checkIn,
      checkOut: d.checkOut,
      firstName: d.firstName,
      lastName: d.lastName,
      email: d.email,
      phone: d.phone,
      adults: d.adults,
      children: d.children,
      specialRequest: d.specialRequest || "",
      status: "pending",
    });
  } catch (e) {
    return {
      status: "error",
      message: "Une erreur est survenue à l'enregistrement. Réessayez ou appelez-nous.",
    };
  }

  // Envoi des e-mails (au mieux : ne bloque jamais la demande).
  try {
    const settings = await getSettings();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const host = hostInfoFromSettings(settings, siteUrl);
    const notifList = parseRecipients(settings.notification_email || process.env.DEFAULT_NOTIFICATION_EMAIL || "");

    const req: ReqInfo = {
      firstName: d.firstName,
      lastName: d.lastName,
      email: d.email,
      phone: d.phone,
      checkIn: d.checkIn,
      checkOut: d.checkOut,
      adults: d.adults,
      children: d.children,
      roomLabel,
      specialRequest: d.specialRequest,
    };

    const owner = emailOwnerNewRequest(req, host);
    const guest = emailGuestReceived(req, host);

    await Promise.allSettled([
      notifList.length
        ? sendEmail({ to: notifList, subject: owner.subject, html: owner.html, text: owner.text, replyTo: d.email })
        : Promise.resolve(),
      sendEmail({ to: d.email, subject: guest.subject, html: guest.html, text: guest.text, replyTo: host.emailPublic }),
    ]);
  } catch {
    /* les e-mails ne doivent jamais faire échouer la demande */
  }

  const nights = diffNights(d.checkIn, d.checkOut);
  return {
    status: "success",
    message: `Demande envoyée pour ${nights} nuit${nights > 1 ? "s" : ""}.`,
  };
}
