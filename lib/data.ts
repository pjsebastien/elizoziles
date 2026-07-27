import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, isNull, or } from "drizzle-orm";
import {
  getDb,
  rooms,
  photos,
  siteContent,
  settings,
  faq,
  reviews,
  contactMessages,
  reservationRequests,
  blockedPeriods,
} from "./db";

// --- Contenu "vitrine" (mémoïsé par requête via React cache) ---------------

export const getActiveRooms = cache(async () => {
  return getDb()
    .select()
    .from(rooms)
    .where(eq(rooms.active, true))
    .orderBy(asc(rooms.sortOrder));
});

export const getAllRooms = cache(async () => {
  return getDb().select().from(rooms).orderBy(asc(rooms.sortOrder));
});

export const getRoomBySlug = cache(async (slug: string) => {
  const rows = await getDb().select().from(rooms).where(eq(rooms.slug, slug)).limit(1);
  return rows[0] ?? null;
});

export const getRoomById = cache(async (id: number) => {
  const rows = await getDb().select().from(rooms).where(eq(rooms.id, id)).limit(1);
  return rows[0] ?? null;
});

export const getSettings = cache(async (): Promise<Record<string, string>> => {
  const rows = await getDb().select().from(settings);
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  return map;
});

export const getContent = cache(async (): Promise<Record<string, string>> => {
  const rows = await getDb().select().from(siteContent);
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  return map;
});

export const getContentGrouped = cache(async () => {
  return getDb()
    .select()
    .from(siteContent)
    .orderBy(asc(siteContent.groupName), asc(siteContent.sortOrder));
});

export const getActiveFaq = cache(async () => {
  return getDb()
    .select()
    .from(faq)
    .where(eq(faq.active, true))
    .orderBy(asc(faq.sortOrder));
});

export const getAllFaq = cache(async () => {
  return getDb().select().from(faq).orderBy(asc(faq.sortOrder));
});

export const getActiveReviews = cache(async () => {
  return getDb()
    .select()
    .from(reviews)
    .where(eq(reviews.featured, true))
    .orderBy(asc(reviews.sortOrder));
});

export const getAllPhotos = cache(async () => {
  return getDb().select().from(photos).orderBy(asc(photos.sortOrder), asc(photos.id));
});

export const getPhotosByCategory = cache(async (category: string) => {
  return getDb()
    .select()
    .from(photos)
    .where(eq(photos.category, category))
    .orderBy(asc(photos.sortOrder), asc(photos.id));
});

export const getRoomPhotos = cache(async (roomId: number) => {
  return getDb()
    .select()
    .from(photos)
    .where(eq(photos.roomId, roomId))
    .orderBy(asc(photos.sortOrder), asc(photos.id));
});

// --- Disponibilité (jamais mémoïsé : toujours frais) -----------------------

export async function getAcceptedBookings(roomId: number) {
  return getDb()
    .select({
      checkIn: reservationRequests.checkIn,
      checkOut: reservationRequests.checkOut,
      adults: reservationRequests.adults,
      children: reservationRequests.children,
    })
    .from(reservationRequests)
    .where(
      and(eq(reservationRequests.roomId, roomId), eq(reservationRequests.status, "accepted"))
    );
}

export async function getBlocksForRoom(roomId: number) {
  // Blocages spécifiques à la chambre OU blocages globaux (roomId null = toute l'auberge).
  return getDb()
    .select({ startDate: blockedPeriods.startDate, endDate: blockedPeriods.endDate })
    .from(blockedPeriods)
    .where(or(eq(blockedPeriods.roomId, roomId), isNull(blockedPeriods.roomId)));
}

// --- Back-office -----------------------------------------------------------

export async function getReservationsByStatus(status?: string) {
  const db = getDb();
  const q = db.select().from(reservationRequests);
  if (status) {
    return q.where(eq(reservationRequests.status, status)).orderBy(desc(reservationRequests.createdAt));
  }
  return q.orderBy(desc(reservationRequests.createdAt));
}

export async function getReservationById(id: number) {
  const rows = await getDb()
    .select()
    .from(reservationRequests)
    .where(eq(reservationRequests.id, id))
    .limit(1);
  return rows[0] ?? null;
}

export async function getPendingCount(): Promise<number> {
  const rows = await getDb()
    .select({ id: reservationRequests.id })
    .from(reservationRequests)
    .where(eq(reservationRequests.status, "pending"));
  return rows.length;
}

export async function getAllBlocks() {
  return getDb().select().from(blockedPeriods).orderBy(desc(blockedPeriods.startDate));
}

export async function getUnreadMessagesCount(): Promise<number> {
  const rows = await getDb()
    .select({ id: contactMessages.id })
    .from(contactMessages)
    .where(eq(contactMessages.read, false));
  return rows.length;
}

export async function getContactMessages() {
  return getDb().select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
}

export async function getAllReviews() {
  return getDb().select().from(reviews).orderBy(asc(reviews.sortOrder), asc(reviews.id));
}
