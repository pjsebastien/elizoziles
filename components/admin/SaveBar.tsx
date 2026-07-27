"use client";
import { Loader2, Check } from "lucide-react";
import type { SaveState } from "@/lib/admin-types";

export function SaveBar({
  pending,
  state,
  label = "Enregistrer",
}: {
  pending: boolean;
  state: SaveState;
  label?: string;
}) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-4 flex items-center gap-3 border-t border-line bg-kaz/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
      <button type="submit" disabled={pending} className="btn btn-primary">
        {pending && <Loader2 size={18} className="animate-spin" />} {label}
      </button>
      {state.ok && (
        <span className="inline-flex items-center gap-1 text-sm font-medium text-canne">
          <Check size={16} /> Enregistré
        </span>
      )}
      {state.error && <span className="text-sm font-medium text-flamboyant">{state.error}</span>}
    </div>
  );
}
