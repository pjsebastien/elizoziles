import { desc } from "drizzle-orm";
import { Plus, Check, Trash2, StickyNote, RotateCcw } from "lucide-react";
import { getDb, notes } from "@/lib/db";
import { formatDateFr, utcToISO } from "@/lib/dates";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { cn } from "@/lib/utils";
import type { Note } from "@/lib/db/schema";
import { addNote, toggleNote, deleteNote } from "./actions";

export const dynamic = "force-dynamic";

export default async function RemarquesPage() {
  const all = await getDb().select().from(notes).orderBy(desc(notes.createdAt));
  const todo = all.filter((n) => !n.done);
  const done = all.filter((n) => n.done);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl md:text-3xl">Remarques</h1>
        <p className="mt-1 text-vanille">
          Notez ici les soucis ou idées à propos du site, pour les retrouver et les régler facilement.
        </p>
      </header>

      <form action={addNote} className="space-y-3 rounded-2xl border border-line bg-kaz p-5">
        <textarea
          name="text"
          required
          rows={2}
          placeholder="Ex : sur mon téléphone, le bouton Réserver est trop bas…"
          className="textarea"
        />
        <SubmitButton className="btn btn-primary">
          <Plus size={16} /> Ajouter une remarque
        </SubmitButton>
      </form>

      {all.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-kaz py-12 text-center">
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-sab text-vanille">
            <StickyNote size={22} />
          </div>
          <p className="text-sm text-vanille">Aucune remarque pour le moment.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {todo.map((n) => <NoteCard key={n.id} n={n} />)}
          {done.length > 0 && (
            <details className="group">
              <summary className="cursor-pointer select-none list-none font-semibold text-basalte">
                Réglées ({done.length})
              </summary>
              <div className="mt-3 space-y-3">
                {done.map((n) => <NoteCard key={n.id} n={n} />)}
              </div>
            </details>
          )}
        </div>
      )}
    </div>
  );
}

function NoteCard({ n }: { n: Note }) {
  const created = utcToISO(new Date(new Date(n.createdAt).getTime() + 4 * 3_600_000));
  return (
    <div className={cn("rounded-2xl border border-line bg-kaz p-4", n.done && "opacity-60")}>
      <p className={cn("whitespace-pre-wrap text-basalte/90", n.done && "text-vanille line-through")}>{n.text}</p>
      <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
        <span className="text-xs text-vanille">Le {formatDateFr(created)}</span>
        <div className="flex items-center gap-4">
          <form action={toggleNote}>
            <input type="hidden" name="id" value={n.id} />
            <input type="hidden" name="done" value={String(n.done)} />
            <SubmitButton className="inline-flex items-center gap-1 text-xs font-medium text-canne hover:underline">
              {n.done ? <><RotateCcw size={13} /> Rouvrir</> : <><Check size={14} /> Marquer réglée</>}
            </SubmitButton>
          </form>
          <form action={deleteNote}>
            <input type="hidden" name="id" value={n.id} />
            <SubmitButton confirm="Supprimer cette remarque ?" className="inline-flex items-center gap-1 text-xs font-medium text-flamboyant hover:underline">
              <Trash2 size={13} /> Supprimer
            </SubmitButton>
          </form>
        </div>
      </div>
    </div>
  );
}
