"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus, EyeOff, Images, ArrowRight } from "lucide-react";
import { PhotoCropModal, type Slot } from "./PhotoCropModal";
import { archivePhoto, updatePhotoAlt } from "@/app/admin/(app)/photos/actions";
import { SubmitButton } from "./SubmitButton";
import type { Photo, Room } from "@/lib/db/schema";

const SLOTS: (Slot & { key: string; single?: boolean })[] = [
  { key: "hero", label: "Photo principale accueil (ordinateur)", category: "hero", aspect: 16 / 9, targetWidth: 1920, single: true },
  { key: "hero_mobile", label: "Photo d'accueil - version mobile (facultatif)", category: "hero_mobile", aspect: 4 / 5, targetWidth: 1080, single: true },
  { key: "gallery", label: "La maison (galerie d'accueil)", category: "gallery", aspect: 4 / 3, targetWidth: 1400 },
  { key: "life", label: "La vie à l'auberge", category: "life", aspect: 4 / 3, targetWidth: 1400, single: true },
  { key: "intro", label: "Section esprit backpacker (plaque)", category: "intro", aspect: 3 / 4, targetWidth: 900, single: true },
];

export function PhotosManager({ photos, rooms }: { photos: Photo[]; rooms: Room[] }) {
  const [modal, setModal] = useState<Slot | null>(null);

  const inCat = (cat: string) => photos.filter((p) => p.category === cat && !p.roomId);
  const inRoom = (roomId: number) => photos.filter((p) => p.roomId === roomId);
  const libraryCount = photos.filter((p) => p.category === "library").length;

  return (
    <div className="space-y-6">
      {SLOTS.map((slot) => {
        const list = inCat(slot.category);
        const canAdd = !slot.single || list.length === 0;
        return (
          <PhotoSection
            key={slot.key}
            title={slot.label}
            photos={list}
            canAdd={canAdd}
            onAdd={() => setModal({ label: slot.label, category: slot.category, aspect: slot.aspect, targetWidth: slot.targetWidth })}
          />
        );
      })}

      <h2 className="pt-2 font-display text-xl">Photos des chambres</h2>
      {rooms.map((room) => (
        <PhotoSection
          key={room.id}
          title={room.name}
          photos={inRoom(room.id)}
          canAdd
          onAdd={() => setModal({ label: room.name, category: "room", aspect: 4 / 3, targetWidth: 1400, roomId: room.id })}
        />
      ))}

      <Link
        href="/admin/bibliotheque"
        className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-kaz p-5 transition-colors hover:bg-sab"
      >
        <span className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-lagon/10 text-lagon"><Images size={20} /></span>
          <span>
            <span className="block font-display text-lg">Bibliothèque de photos</span>
            <span className="block text-sm text-vanille">
              {libraryCount > 0 ? `${libraryCount} photo(s) retirée(s) du site, réutilisables.` : "Les photos retirées du site sont conservées ici."}
            </span>
          </span>
        </span>
        <ArrowRight size={18} className="shrink-0 text-vanille" />
      </Link>

      {modal && <PhotoCropModal slot={modal} rooms={rooms} onClose={() => setModal(null)} />}
    </div>
  );
}

function PhotoSection({
  title, photos, canAdd, onAdd,
}: {
  title: string; photos: Photo[]; canAdd: boolean; onAdd: () => void;
}) {
  return (
    <section className="rounded-2xl border border-line bg-kaz p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="font-display text-lg">{title}</h3>
        {canAdd && (
          <button onClick={onAdd} className="btn btn-secondary">
            <Plus size={16} /> Ajouter
          </button>
        )}
      </div>
      {photos.length === 0 ? (
        <p className="text-sm text-vanille">Aucune photo pour le moment.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {photos.map((p) => (
            <div key={p.id} className="overflow-hidden rounded-xl border border-line">
              <div className="relative aspect-[4/3] bg-sab">
                <Image src={p.url} alt={p.alt} fill sizes="300px" className="object-cover" />
              </div>
              <div className="space-y-2 p-3">
                <form action={updatePhotoAlt} className="flex gap-2">
                  <input type="hidden" name="id" value={p.id} />
                  <input name="alt" defaultValue={p.alt} placeholder="Description de la photo" className="input flex-1 text-sm" />
                  <SubmitButton className="btn btn-primary px-3">OK</SubmitButton>
                </form>
                <form action={archivePhoto} className="text-right">
                  <input type="hidden" name="id" value={p.id} />
                  <SubmitButton className="inline-flex items-center gap-1 text-xs font-medium text-vanille hover:text-flamboyant">
                    <EyeOff size={13} /> Retirer du site
                  </SubmitButton>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
