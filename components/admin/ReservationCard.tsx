import { Phone, Mail, CalendarDays, Users, RotateCcw, Trash2 } from "lucide-react";
import { formatDateFr, diffNights, utcToISO } from "@/lib/dates";
import { reopenReservation, deleteReservation } from "@/app/admin/actions";
import { SubmitButton } from "./SubmitButton";
import { PendingActions } from "./PendingActions";
import { cn } from "@/lib/utils";
import type { ReservationRequest } from "@/lib/db/schema";

const STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: "En attente", cls: "bg-frangipani/25 text-[#8a6a12]" },
  accepted: { label: "Acceptée", cls: "bg-canne/15 text-canne" },
  refused: { label: "Refusée", cls: "bg-flamboyant/10 text-flamboyant" },
  cancelled: { label: "Annulée", cls: "bg-sab text-vanille" },
};

export function ReservationCard({ r }: { r: ReservationRequest }) {
  const nights = diffNights(r.checkIn, r.checkOut);
  const st = STATUS[r.status] || STATUS.pending;
  const isPending = r.status === "pending";
  const created = utcToISO(new Date(new Date(r.createdAt).getTime() + 4 * 3_600_000));

  return (
    <div className={cn("rounded-2xl border bg-kaz p-5 shadow-card", isPending ? "border-frangipani/50" : "border-line")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-display text-lg leading-tight">{r.firstName} {r.lastName}</div>
          <div className="text-sm text-vanille">{r.roomLabel}</div>
          {r.adminNote?.toLowerCase().includes("manuel") && (
            <span className="mt-1 inline-block rounded-full bg-lagon/10 px-2 py-0.5 text-xs font-medium text-lagon">
              Ajout manuel
            </span>
          )}
        </div>
        <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold", st.cls)}>{st.label}</span>
      </div>

      <div className="mt-4 space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <CalendarDays size={16} className="shrink-0 text-lagon" />
          <span>
            <strong>{formatDateFr(r.checkIn)}</strong> → <strong>{formatDateFr(r.checkOut)}</strong>{" "}
            <span className="text-vanille">({nights} nuit{nights > 1 ? "s" : ""})</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Users size={16} className="shrink-0 text-lagon" />
          {r.adults} adulte{r.adults > 1 ? "s" : ""}{r.children > 0 ? `, ${r.children} enfant${r.children > 1 ? "s" : ""}` : ""}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-0.5">
          <a href={`tel:${r.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 font-medium text-lagon">
            <Phone size={15} /> {r.phone}
          </a>
          <a href={`mailto:${r.email}`} className="inline-flex items-center gap-1.5 break-all font-medium text-lagon">
            <Mail size={15} /> {r.email}
          </a>
        </div>
        {r.specialRequest && (
          <p className="mt-1 rounded-xl bg-sab px-3 py-2 italic text-basalte/80">« {r.specialRequest} »</p>
        )}
      </div>

      {isPending ? (
        <PendingActions id={r.id} />
      ) : (
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-xs text-vanille">Reçue le {formatDateFr(created)}</span>
          <div className="flex items-center gap-4">
            <form action={reopenReservation}>
              <input type="hidden" name="id" value={r.id} />
              <SubmitButton className="inline-flex items-center gap-1.5 text-xs font-medium text-vanille hover:text-flamboyant">
                <RotateCcw size={14} /> Remettre en attente
              </SubmitButton>
            </form>
            <form action={deleteReservation}>
              <input type="hidden" name="id" value={r.id} />
              <SubmitButton confirm="Supprimer définitivement cette réservation ? Les dates seront de nouveau libres." className="inline-flex items-center gap-1 text-xs font-medium text-flamboyant hover:underline">
                <Trash2 size={13} /> Supprimer
              </SubmitButton>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
