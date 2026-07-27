import { getAllRooms } from "@/lib/data";
import { RoomEditForm } from "@/components/admin/RoomEditForm";

export const dynamic = "force-dynamic";

export default async function ChambresAdminPage() {
  const rooms = await getAllRooms();
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl md:text-3xl">Chambres &amp; tarifs</h1>
        <p className="mt-1 text-vanille">Touchez une chambre pour l'ouvrir et modifier ses infos, tarifs et capacité.</p>
      </header>
      <div className="space-y-3">
        {rooms.map((r) => (
          <RoomEditForm key={r.id} room={r} />
        ))}
      </div>
    </div>
  );
}
