"use client";
import { useActionState } from "react";
import { Check, X, Loader2 } from "lucide-react";
import { acceptReservation, refuseReservation, deleteReservation } from "@/app/admin/actions";
import type { SaveState } from "@/lib/admin-types";
import { SubmitButton } from "./SubmitButton";

export function PendingActions({ id }: { id: number }) {
  const [state, acceptAction, pending] = useActionState<SaveState, FormData>(acceptReservation, {});

  return (
    <div className="mt-5 space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <form action={refuseReservation}>
          <input type="hidden" name="id" value={id} />
          <SubmitButton className="btn btn-block border-[1.5px] border-flamboyant bg-transparent py-3.5 font-semibold text-flamboyant hover:bg-flamboyant hover:text-white">
            <X size={18} /> Refuser
          </SubmitButton>
        </form>
        <form action={acceptAction}>
          <input type="hidden" name="id" value={id} />
          <button type="submit" disabled={pending} className="btn btn-block bg-canne py-3.5 font-semibold text-white hover:bg-[#4a6a2f] disabled:opacity-70">
            {pending ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />} Accepter
          </button>
        </form>
      </div>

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
