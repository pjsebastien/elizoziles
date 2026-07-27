import { eachNightISO } from "./dates";

// Logique de disponibilité :fonctions PURES (testables, sans base de données).
//
// Modèle unifié :
//  - Chambre privée : bookingUnit = "room", capacity = 1. Une demande acceptée
//    occupe la chambre entière pour ses nuits.
//  - Dortoir : bookingUnit = "bed", capacity = nombre de lits. Une demande occupe
//    (adultes + enfants) lits.
//  - Un blocage manuel rend la/les nuit(s) totalement indisponibles.

export type BookingUnit = "room" | "bed";

export interface RoomCapacity {
  bookingUnit: BookingUnit;
  capacity: number;
}

export interface BookingLike {
  checkIn: string; // "YYYY-MM-DD" (inclus)
  checkOut: string; // "YYYY-MM-DD" (exclu)
  adults: number;
  children: number;
}

export interface BlockLike {
  startDate: string; // première nuit bloquée (incluse)
  endDate: string; // dernière nuit bloquée (incluse)
}

export interface AvailabilityResult {
  available: boolean;
  reason?: string;
}

function unitsForBooking(room: RoomCapacity, b: { adults: number; children: number }): number {
  return room.bookingUnit === "bed" ? Math.max(1, (b.adults || 0) + (b.children || 0)) : 1;
}

function capacityUnits(room: RoomCapacity): number {
  return room.bookingUnit === "bed" ? Math.max(1, room.capacity) : 1;
}

function bookingCoversNight(b: BookingLike, night: string): boolean {
  return b.checkIn <= night && night < b.checkOut;
}

function blockCoversNight(bl: BlockLike, night: string): boolean {
  return bl.startDate <= night && night <= bl.endDate;
}

/**
 * Une demande [checkIn, checkOut) pour `guests` personnes tient-elle dans la chambre,
 * compte tenu des réservations déjà acceptées et des blocages ?
 */
export function checkAvailability(
  room: RoomCapacity,
  guests: number,
  checkIn: string,
  checkOut: string,
  acceptedBookings: BookingLike[],
  blocks: BlockLike[]
): AvailabilityResult {
  if (!checkIn || !checkOut) return { available: false, reason: "Dates manquantes." };
  if (checkOut <= checkIn)
    return { available: false, reason: "La date de départ doit être après la date d'arrivée." };

  const cap = capacityUnits(room);
  const requested = room.bookingUnit === "bed" ? Math.max(1, guests) : 1;
  if (requested > cap)
    return { available: false, reason: "Le nombre de personnes dépasse la capacité." };

  for (const night of eachNightISO(checkIn, checkOut)) {
    if (blocks.some((bl) => blockCoversNight(bl, night))) {
      return { available: false, reason: "Ces dates ne sont pas disponibles." };
    }
    const used = acceptedBookings
      .filter((b) => bookingCoversNight(b, night))
      .reduce((sum, b) => sum + unitsForBooking(room, b), 0);
    if (used + requested > cap) {
      return { available: false, reason: "Complet sur ces dates." };
    }
  }
  return { available: true };
}

export interface NightOccupancy {
  date: string;
  used: number;
  capacity: number;
  blocked: boolean;
  full: boolean;
}

/** Occupation nuit par nuit sur [from, to) :pour le calendrier du back-office. */
export function roomOccupancy(
  room: RoomCapacity,
  from: string,
  to: string,
  acceptedBookings: BookingLike[],
  blocks: BlockLike[]
): NightOccupancy[] {
  const cap = capacityUnits(room);
  return eachNightISO(from, to).map((night) => {
    const blocked = blocks.some((bl) => blockCoversNight(bl, night));
    const used = acceptedBookings
      .filter((b) => bookingCoversNight(b, night))
      .reduce((sum, b) => sum + unitsForBooking(room, b), 0);
    return { date: night, used, capacity: cap, blocked, full: blocked || used >= cap };
  });
}
