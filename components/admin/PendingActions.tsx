"use client";
import { useActionState, useState } from "react";
import { Check, X, Loader2 } from "lucide-react";
import { acceptReservation, refuseReservation, deleteReservation } from "@/app/admin/actions";
import type { SaveState } from "@/lib/admin-types";
import { SubmitButton } from "./SubmitButton";

export function PendingActions({ id }: { id: number }) {
  const [state, acceptAction, pending] = useActionState<SaveState, FormData>(acceptReservation, {});
  const [refusing, setRefusing] = useState(false);

  return (
    <div className="mt-5 space-y-3">
      {refusing ? (
        <form action={refuseReservation} className="space-y-2 rounded-xl border border-flamboyant/40 bg-flamboyant/5 p-3">
          <input type="hidden" name="id" value={id} />
          <label className="block text-sm font-medium text-basalte">
            Motif du refus <span className="font-normal text-vanille">(facultatif, ajouté à l&apos;e-mail au client)</span>
          </label>
          <textarea
            name="reason"
            rows={2}
            className="textarea"
            placeholder="Ex : complet sur ces dates, l'auberge est fermée cette semaine..."
          />
          <div className="flex gap-2">
            <button type="button" onClick={() => setRefusing(false)} className="btn btn-ghost">
              Annuler
            </button>
            <SubmitButton className="btn btn-block flex-1 bg-flamboyant py-2.5 font-semibold text-white hover:bg-flamboyant/90">
              <X size={16} /> Confirmer le refus
            </SubmitButton>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRefusing(true)}
            className="btn btn-block border-[1.5px] border-flamboyant bg-transparent py-3.5 font-semibold text-flamboyant hover:bg-flamboyant hover:text-white"
          >
            <X size={18} /> Refuser
          </button>
          <form action={acceptAction}>
            <input type="hidden" name="id" value={id} />
            <button type="submit" disabled={pending} className="btn btn-block bg-canne py-3.5 font-semibold text-white hover:bg-[#4a6a2f] disabled:opacity-70">
              {pending ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />} Accepter
            </button>
          </form>
        </div>
      )}

      {state.error && (
        <p className="rounded-xl bg-flamboyant/10 px-3 py-2 text-sm font-medium text-flamboyant">{state.error}</p>
      )}

      <form action={deleteReservation} className="text-center">
        <input type="hidden" name="id" value={id} />
        <SubmitButton confirm="Supprimer cette demande ?" className="text-xs font-medium text-vanille hover:text-flamboyant">
          Supprimer
        </SubmitButton>
      </form>
    </div>
  );
}
