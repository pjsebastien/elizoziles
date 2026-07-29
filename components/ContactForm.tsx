"use client";
import { useActionState, useEffect, useState } from "react";
import { Send, Loader2, CheckCircle2 } from "lucide-react";
import { submitContact, type ContactState } from "@/app/(site)/contact/actions";
import { cn } from "@/lib/utils";

export function ContactForm() {
  const [state, formAction, pending] = useActionState<ContactState, FormData>(submitContact, {
    status: "idle",
  });
  const [ts, setTs] = useState(0);
  useEffect(() => setTs(Date.now()), []);

  if (state.status === "success") {
    return (
      <div className="rounded-2xl border border-line bg-kaz p-8 text-center shadow-card">
        <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-canne/15 text-canne">
          <CheckCircle2 size={30} />
        </div>
        <h2 className="font-display text-xl">Message envoyé, merci&nbsp;!</h2>
        <p className="mt-2 text-vanille">On vous répond au plus vite. À très bientôt&nbsp;!</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <input type="hidden" name="ts" value={ts} />
      <div>
        <label className="label" htmlFor="name">Votre nom</label>
        <input id="name" name="name" required maxLength={120} className="input" autoComplete="name" />
      </div>
      <div>
        <label className="label" htmlFor="email">Votre e-mail</label>
        <input id="email" name="email" type="email" required className="input" autoComplete="email" inputMode="email" />
      </div>
      <div>
        <label className="label" htmlFor="message">Votre message</label>
        <textarea id="message" name="message" required rows={5} maxLength={4000} className="textarea" placeholder="Bonjour, je vous contacte au sujet de…" />
      </div>

      {state.status === "error" && (
        <p className="rounded-xl bg-flamboyant/10 px-4 py-3 text-sm font-medium text-flamboyant">{state.message}</p>
      )}

      <button type="submit" disabled={pending} className={cn("btn btn-primary btn-lg btn-block", pending && "opacity-60")}>
        {pending ? (<><Loader2 size={18} className="animate-spin" /> Envoi…</>) : (<><Send size={18} /> Envoyer le message</>)}
      </button>
    </form>
  );
}
