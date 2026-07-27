import { NextRequest, NextResponse } from "next/server";
import { getRoomBySlug, getAcceptedBookings, getBlocksForRoom } from "@/lib/data";
import { checkAvailability, type BookingUnit } from "@/lib/availability";
import { isValidISO } from "@/lib/dates";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const slug = sp.get("room") || "";
  const checkIn = sp.get("checkIn") || "";
  const checkOut = sp.get("checkOut") || "";
  const guests = Math.max(1, parseInt(sp.get("guests") || "1", 10) || 1);

  if (!slug || !isValidISO(checkIn) || !isValidISO(checkOut)) {
    return NextResponse.json({ ok: false, error: "Paramètres invalides." }, { status: 400 });
  }

  const room = await getRoomBySlug(slug);
  if (!room || !room.active) {
    return NextResponse.json({ ok: false, error: "Hébergement introuvable." }, { status: 404 });
  }

  const [bookings, blocks] = await Promise.all([
    getAcceptedBookings(room.id),
    getBlocksForRoom(room.id),
  ]);

  const result = checkAvailability(
    { bookingUnit: room.bookingUnit as BookingUnit, capacity: room.capacity },
    guests,
    checkIn,
    checkOut,
    bookings,
    blocks
  );

  return NextResponse.json({
    ok: true,
    available: result.available,
    reason: result.reason,
    room: {
      name: room.name,
      priceNight1p: room.priceNight1p,
      priceNight2p: room.priceNight2p,
      maxGuests: room.maxGuests,
      bookingUnit: room.bookingUnit,
    },
  });
}
