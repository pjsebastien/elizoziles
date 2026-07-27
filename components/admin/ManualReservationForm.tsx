"use client";
import { useActionState, useState } from "react";
import { Plus, X, Loader2, Check } from "lucide-react";
import { addManualReservation } from "@/app/admin/actions";
import type { SaveState } from "@/lib/admin-types";
import { todayISO, addDaysISO } from "@/lib/dates";

export interface RoomChoice {
  slug: string;
  name: string;
  subtitle: string;
  maxGuests: number;
}

export interface ReservationPrefill {
  roomSlug?: string;
  checkIn?: string;
  checkOut?: string;
}

export function ManualReservationForm({
  rooms,
  prefill,
  onClose,
}: {
  rooms: RoomChoice[];
  prefill?: ReservationPrefill | null;
  onClose?: () => void;
}) {
  const [open, setOpen] = useState(Boolean(prefill));
  const [state, action, pending] = useActionState<SaveState, FormData>(addManualReservation, {});
  const today = todayISO();
  const [checkIn, setCheckIn] = useState(prefill?.checkIn ?? "");

  const close = () => {
    setOpen(false);
    onClose?.();
  };

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn btn-secondary">
        <Plus size={18} /> Ajouter une réservation
      </button>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-kaz p-5">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-display text-lg">Ajouter une réservation</h2>
        <button onClick={close} className="rounded-full p-1 hover:bg-sab" aria-label="Fermer">
          <X size={18} />
        </button>
      </div>
      <p className="mb-4 text-sm text-vanille">
        Pour une réservation prise par téléphone, WhatsApp ou en direct. Elle sera enregistrée comme
        confirmée et bloquera les dates (aucun e-mail n'est envoyé).
      </p>

      <form action={action} className="space-y-4">
        <label className="block">
          <span className="label">Hébergement</span>
          <select name="roomSlug" required defaultValue={prefill?.roomSlug} className="select">
            {rooms.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
          </select>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">Arrivée</span>
            <input name="checkIn" type="date" min={today} required className="input" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
          </label>
          <label className="block">
            <span className="label">Départ</span>
            <input name="checkOut" type="date" min={checkIn ? addDaysISO(checkIn, 1) : addDaysISO(today, 1)} defaultValue={prefill?.checkOut} required className="input" />
          </label>
          <label className="block">
            <span className="label">Prénom</span>
            <input name="firstName" className="input" />
          </label>
          <label className="block">
            <span className="label">Nom</span>
            <input name="lastName" className="input" />
          </label>
          <label className="block">
            <span className="label">Téléphone <span className="font-normal text-vanille">(facultatif)</span></span>
            <input name="phone" type="tel" className="input" />
          </label>
          <label className="block">
            <span className="label">E-mail <span className="font-normal text-vanille">(facultatif)</span></span>
            <input name="email" type="email" className="input" />
          </label>
          <label className="block">
            <span className="label">Adultes</span>
            <input name="adults" type="number" min={1} defaultValue={1} className="input" />
          </label>
          <label className="block">
            <span className="label">Enfants</span>
            <input name="children" type="number" min={0} defaultValue={0} className="input" />
          </label>
        </div>

        <label className="block">
          <span className="label">Note <span className="font-normal text-vanille">(facultatif)</span></span>
          <input name="note" placeholder="Réservé par téléphone…" className="input" />
        </label>

        {state.error && <p className="rounded-xl bg-flamboyant/10 px-4 py-2.5 text-sm font-medium text-flamboyant">{state.error}</p>}
        {state.ok && (
          <p className="inline-flex items-center gap-1 rounded-xl bg-canne/15 px-4 py-2.5 text-sm font-medium text-canne">
            <Check size={16} /> Réservation ajoutée. Vous pouvez en saisir une autre ou fermer.
          </p>
        )}

        <div className="flex gap-3">
          <button type="button" onClick={close} className="btn btn-ghost">Fermer</button>
          <button type="submit" disabled={pending} className="btn btn-primary flex-1">
            {pending ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />} Enregistrer
          </button>
        </div>
      </form>
    </div>
  );
}
