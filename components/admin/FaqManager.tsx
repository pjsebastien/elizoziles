import { Trash2, Plus } from "lucide-react";
import { updateFaq, deleteFaq, addFaq } from "@/app/admin/(app)/contenu/actions";
import { SubmitButton } from "./SubmitButton";
import type { Faq } from "@/lib/db/schema";

export function FaqManager({ items }: { items: Faq[] }) {
  return (
    <div className="space-y-4">
      {items.map((f) => (
        <div key={f.id} className="rounded-2xl border border-line bg-kaz p-5">
          <form action={updateFaq} className="space-y-3">
            <input type="hidden" name="id" value={f.id} />
            <input name="question" defaultValue={f.question} className="input font-medium" />
            <textarea name="answer" defaultValue={f.answer} rows={3} className="textarea" />
            <div className="flex items-center justify-between gap-3">
              <SubmitButton className="btn btn-primary">Enregistrer</SubmitButton>
            </div>
          </form>
          <form action={deleteFaq} className="mt-2 text-right">
            <input type="hidden" name="id" value={f.id} />
            <SubmitButton confirm="Supprimer cette question ?" className="inline-flex items-center gap-1 text-xs font-medium text-flamboyant hover:underline">
              <Trash2 size={14} /> Supprimer
            </SubmitButton>
          </form>
        </div>
      ))}

      <div className="rounded-2xl border border-dashed border-line bg-kaz p-5">
        <h3 className="mb-3 font-display text-base">Ajouter une question</h3>
        <form action={addFaq} className="space-y-3">
          <input name="question" placeholder="La question" required className="input" />
          <textarea name="answer" placeholder="La réponse" required rows={3} className="textarea" />
          <SubmitButton className="btn btn-secondary">
            <Plus size={16} /> Ajouter
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}
