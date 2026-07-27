import { Inbox } from "lucide-react";
import { getReservationsByStatus, getAllRooms } from "@/lib/data";
import { todayISO } from "@/lib/dates";
import { ReservationCard } from "@/components/admin/ReservationCard";
import { ManualReservationForm } from "@/components/admin/ManualReservationForm";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [all, rooms] = await Promise.all([getReservationsByStatus(), getAllRooms()]);
  const today = todayISO();
  const pending = all.filter((r) => r.status === "pending");
  const confirmed = all
    .filter((r) => r.status === "accepted" && r.checkOut >= today)
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  const history = all.filter(
    (r) => r.status !== "pending" && !(r.status === "accepted" && r.checkOut >= today)
  );
  const roomChoices = rooms
    .filter((r) => r.active)
    .map((r) => ({ slug: r.slug, name: r.name, subtitle: r.subtitle, maxGuests: r.maxGuests }));

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-2xl md:text-3xl">Demandes de réservation</h1>
        <p className="mt-1 text-vanille">
          {pending.length > 0
            ? `${pending.length} demande${pending.length > 1 ? "s" : ""} en attente de votre réponse.`
            : "Aucune demande en attente pour le moment."}
        </p>
      </header>

      <ManualReservationForm rooms={roomChoices} />

      {pending.length > 0 ? (
        <div className="space-y-4">
          {pending.map((r) => (
            <ReservationCard key={r.id} r={r} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-line bg-kaz py-14 text-center">
          <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-sab text-vanille">
            <Inbox size={26} />
          </div>
          <p className="font-display text-lg">Tout est à jour</p>
          <p className="mt-1 text-sm text-vanille">Les nouvelles demandes apparaîtront ici, et vous recevrez un e-mail.</p>
        </div>
      )}

      {confirmed.length > 0 && (
        <section>
          <h2 className="mb-3 font-display text-xl">Réservations confirmées à venir ({confirmed.length})</h2>
          <div className="space-y-4">
            {confirmed.map((r) => (
              <ReservationCard key={r.id} r={r} />
            ))}
          </div>
        </section>
      )}

      {history.length > 0 && (
        <details className="group">
          <summary className="cursor-pointer select-none list-none font-semibold text-basalte">
            <span className="inline-flex items-center gap-2">
              Historique ({history.length})
              <span className="text-vanille transition-transform group-open:rotate-90">›</span>
            </span>
          </summary>
          <div className="mt-4 space-y-4">
            {history.map((r) => (
              <ReservationCard key={r.id} r={r} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
