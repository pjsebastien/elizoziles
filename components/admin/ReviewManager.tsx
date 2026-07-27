import { Trash2, Plus, Eye, EyeOff } from "lucide-react";
import { updateReview, deleteReview, addReview, toggleReview } from "@/app/admin/(app)/avis/actions";
import { SubmitButton } from "./SubmitButton";
import { cn } from "@/lib/utils";
import type { Review } from "@/lib/db/schema";

export function ReviewManager({ items }: { items: Review[] }) {
  return (
    <div className="space-y-4">
      {items.map((r) => (
        <div key={r.id} className={cn("rounded-2xl border bg-kaz p-5", r.featured ? "border-line" : "border-dashed border-line opacity-70")}>
          <form action={updateReview} className="space-y-3">
            <input type="hidden" name="id" value={r.id} />
            <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
              <input name="author" defaultValue={r.author} placeholder="Nom" className="input" />
              <select name="source" defaultValue={r.source} className="select">
                <option value="google">Google</option>
                <option value="tripadvisor">Tripadvisor</option>
              </select>
              <select name="rating" defaultValue={r.rating} className="select">
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
              </select>
            </div>
            <input name="relativeDate" defaultValue={r.relativeDate} placeholder="il y a 2 mois" className="input" />
            <textarea name="text" defaultValue={r.text} rows={3} className="textarea" />
            <SubmitButton className="btn btn-primary">Enregistrer</SubmitButton>
          </form>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
            <form action={toggleReview}>
              <input type="hidden" name="id" value={r.id} />
              <input type="hidden" name="featured" value={String(r.featured)} />
              <SubmitButton className="inline-flex items-center gap-1 text-xs font-medium text-vanille hover:text-basalte">
                {r.featured ? <><EyeOff size={14} /> Masquer du site</> : <><Eye size={14} /> Afficher sur le site</>}
              </SubmitButton>
            </form>
            <form action={deleteReview}>
              <input type="hidden" name="id" value={r.id} />
              <SubmitButton confirm="Supprimer cet avis ?" className="inline-flex items-center gap-1 text-xs font-medium text-flamboyant hover:underline">
                <Trash2 size={14} /> Supprimer
              </SubmitButton>
            </form>
          </div>
        </div>
      ))}

      <div className="rounded-2xl border border-dashed border-line bg-kaz p-5">
        <h3 className="mb-3 font-display text-base">Ajouter un avis</h3>
        <form action={addReview} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
            <input name="author" placeholder="Nom" required className="input" />
            <select name="source" className="select">
              <option value="google">Google</option>
              <option value="tripadvisor">Tripadvisor</option>
            </select>
            <select name="rating" defaultValue={5} className="select">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
            </select>
          </div>
          <input name="relativeDate" placeholder="il y a 2 mois" className="input" />
          <textarea name="text" placeholder="Le texte de l'avis" required rows={3} className="textarea" />
          <SubmitButton className="btn btn-secondary">
            <Plus size={16} /> Ajouter
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}
