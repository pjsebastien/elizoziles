"use client";
import { useActionState } from "react";
import { Lock, Loader2 } from "lucide-react";
import { login, type LoginState } from "@/app/admin/connexion/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="password">Mot de passe</label>
        <input id="password" name="password" type="password" required autoFocus className="input" />
      </div>
      {state.error && (
        <p className="rounded-xl bg-flamboyant/10 px-4 py-2.5 text-sm font-medium text-flamboyant">{state.error}</p>
      )}
      <button type="submit" disabled={pending} className="btn btn-primary btn-block btn-lg">
        {pending ? <Loader2 size={18} className="animate-spin" /> : <Lock size={18} />} Se connecter
      </button>
    </form>
  );
}
