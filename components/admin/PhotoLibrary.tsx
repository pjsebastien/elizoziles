import Image from "next/image";
import { Trash2, ArchiveRestore } from "lucide-react";
import { restorePhoto, deletePhoto, updatePhotoAlt } from "@/app/admin/(app)/photos/actions";
import { SubmitButton } from "./SubmitButton";
import type { Photo, Room } from "@/lib/db/schema";

export function PhotoLibrary({ library, rooms }: { library: Photo[]; rooms: Room[] }) {
  const reuseTargets = [
    { value: "hero", label: "Photo principale" },
    { value: "gallery", label: "La maison (galerie)" },
    { value: "life", label: "La vie à l'auberge" },
    { value: "intro", label: "Section backpacker" },
    ...rooms.map((r) => ({ value: `room:${r.id}`, label: `Chambre : ${r.name}` })),
  ];

  if (library.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line bg-kaz p-10 text-center text-sm text-vanille">
        La bibliothèque est vide. Les photos que vous retirez du site apparaîtront ici et pourront être réutilisées.
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {library.map((p) => (
        <div key={p.id} className="overflow-hidden rounded-xl border border-line bg-kaz">
          <div className="relative aspect-[4/3] bg-sab">
            <Image src={p.url} alt={p.alt} fill sizes="300px" className="object-cover" />
          </div>
          <div className="space-y-2 p-3">
            <form action={updatePhotoAlt} className="flex gap-2">
              <input type="hidden" name="id" value={p.id} />
              <input name="alt" defaultValue={p.alt} placeholder="Description" className="input flex-1 text-sm" />
              <SubmitButton className="btn btn-primary px-3">OK</SubmitButton>
            </form>
            <form action={restorePhoto} className="flex gap-2">
              <input type="hidden" name="id" value={p.id} />
              <select name="target" className="select flex-1 text-sm">
                {reuseTargets.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
              <SubmitButton className="btn btn-secondary shrink-0 px-3"><ArchiveRestore size={15} /> Réutiliser</SubmitButton>
            </form>
            <form action={deletePhoto} className="text-right">
              <input type="hidden" name="id" value={p.id} />
              <SubmitButton confirm="Supprimer DÉFINITIVEMENT cette photo ? Cette action est irréversible." className="inline-flex items-center gap-1 text-xs font-medium text-flamboyant hover:underline">
                <Trash2 size={13} /> Supprimer définitivement
              </SubmitButton>
            </form>
          </div>
        </div>
      ))}
    </div>
  );
}
