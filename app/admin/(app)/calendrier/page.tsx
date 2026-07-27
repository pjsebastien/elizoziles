import { getAllRooms, getAcceptedBookings, getBlocksForRoom, getAllBlocks } from "@/lib/data";
import { roomOccupancy, type BookingUnit } from "@/lib/availability";
import { todayISO, addDaysISO, formatDateFr } from "@/lib/dates";
import { AvailabilityBoard, type RoomBoard } from "@/components/admin/AvailabilityBoard";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { addBlock, deleteBlock } from "./actions";

export const dynamic = "force-dynamic";

export default async function CalendrierPage() {
  const rooms = (await getAllRooms()).filter((r) => r.active);
  const from = todayISO();
  const to = addDaysISO(from, 92);

  const data: RoomBoard[] = await Promise.all(
    rooms.map(async (room) => {
      const [bookings, blocks] = await Promise.all([
        getAcceptedBookings(room.id),
        getBlocksForRoom(room.id),
      ]);
      const occ = roomOccupancy(
        { bookingUnit: room.bookingUnit as BookingUnit, capacity: room.capacity },
        from,
        to,
        bookings,
        blocks
      );
      return { id: room.id, slug: room.slug, name: room.name, kind: room.kind, occ };
    })
  );

  const roomChoices = rooms.map((r) => ({ slug: r.slug, name: r.name, subtitle: r.subtitle, maxGuests: r.maxGuests }));
  const allBlocks = await getAllBlocks();
  const roomName = (id: number | null) => (id ? rooms.find((r) => r.id === id)?.name ?? "Chambre" : "Toute l'auberge");

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-2xl md:text-3xl">Calendrier</h1>
        <p className="mt-1 text-vanille">Disponibilité par hébergement sur les 3 prochains mois.</p>
      </header>

      <AvailabilityBoard rooms={data} roomChoices={roomChoices} />

      <div>
        <h2 className="mb-1 font-display text-xl">Bloquer des dates</h2>
        <p className="mb-3 text-sm text-vanille">
          Rendez des nuits indisponibles (travaux, congés). Elles n'apparaîtront plus à la réservation.
        </p>

        <form action={addBlock} className="space-y-4 rounded-2xl border border-line bg-kaz p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">Hébergement</span>
              <select name="roomId" className="select">
                <option value="all">Toute l'auberge</option>
                {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="label">Motif (facultatif)</span>
              <input name="reason" placeholder="Travaux, congés…" className="input" />
            </label>
            <label className="block">
              <span className="label">Première nuit bloquée</span>
              <input name="startDate" type="date" min={from} required className="input" />
            </label>
            <label className="block">
              <span className="label">Dernière nuit bloquée</span>
              <input name="endDate" type="date" min={from} required className="input" />
            </label>
          </div>
          <SubmitButton className="btn btn-primary">Bloquer ces dates</SubmitButton>
        </form>

        {allBlocks.length > 0 && (
          <div className="mt-5 space-y-2">
            {allBlocks.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-kaz p-3 text-sm">
                <span>
                  <strong>{roomName(b.roomId)}</strong> : du {formatDateFr(b.startDate)} au {formatDateFr(b.endDate)}
                  {b.reason && <span className="text-vanille"> ({b.reason})</span>}
                </span>
                <form action={deleteBlock}>
                  <input type="hidden" name="id" value={b.id} />
                  <SubmitButton confirm="Débloquer ces dates ?" className="shrink-0 text-xs font-medium text-flamboyant hover:underline">
                    Débloquer
                  </SubmitButton>
                </form>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
