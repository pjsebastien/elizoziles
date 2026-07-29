"use client";
import { useActionState } from "react";
import { KeyRound, Loader2, Check } from "lucide-react";
import { changePassword } from "@/app/admin/(app)/parametres/actions";
import type { SaveState } from "@/lib/admin-types";

export function PasswordForm() {
  const [state, action, pending] = useActionState<SaveState, FormData>(changePassword, {});
  return (
    <form action={action} className="space-y-4 rounded-2xl border border-line bg-kaz p-5">
      <h2 className="inline-flex items-center gap-2 font-display text-lg">
        <KeyRound size={20} className="text-lagon" /> Changer le mot de passe
      </h2>
      <p className="text-sm text-vanille">
        Choisissez un mot de passe facile à retenir pour vous. Il remplacera l&apos;ancien pour vous connecter à cet espace.
      </p>
      <label className="block">
        <span className="label">Mot de passe actuel</span>
        <input name="current" type="password" required autoComplete="current-password" className="input" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Nouveau mot de passe</span>
          <input name="next" type="password" required minLength={6} autoComplete="new-password" className="input" />
        </label>
        <label className="block">
          <span className="label">Confirmer le nouveau</span>
          <input name="confirm" type="password" required minLength={6} autoComplete="new-password" className="input" />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn btn-primary">
          {pending && <Loader2 size={18} className="animate-spin" />} Enregistrer le mot de passe
        </button>
        {state.ok && (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-canne">
            <Check size={16} /> Mot de passe changé
          </span>
        )}
        {state.error && <span className="text-sm font-medium text-flamboyant">{state.error}</span>}
      </div>
    </form>
  );
}
