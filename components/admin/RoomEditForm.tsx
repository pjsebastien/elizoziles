"use client";
import { useActionState } from "react";
import { saveRoom } from "@/app/admin/(app)/chambres/actions";
import type { SaveState } from "@/lib/admin-types";
import type { Room } from "@/lib/db/schema";
import { SaveBar } from "./SaveBar";

function PriceField({ name, label, value }: { name: string; label: string; value: number | null }) {
  return (
    <label className="block">
      <span className="label text-xs">{label}</span>
      <input name={name} type="number" min={0} defaultValue={value ?? ""} className="input" />
    </label>
  );
}

export function RoomEditForm({ room }: { room: Room }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveRoom, {});
  const isDorm = room.kind === "dortoir";

  return (
    <details className="overflow-hidden rounded-2xl border border-line bg-kaz">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5">
        <span className="font-display text-lg">
          {room.name} <span className="font-sans text-sm font-normal text-vanille">· {room.subtitle}</span>
        </span>
        <span className="shrink-0 text-sm text-vanille">{room.priceNight1p} € {room.active ? "" : "· masquée"}</span>
      </summary>

      <form action={action} className="space-y-4 border-t border-line p-5">
        <input type="hidden" name="id" value={room.id} />

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="label">Nom</span><input name="name" defaultValue={room.name} className="input" /></label>
          <label className="block"><span className="label">Sous-titre</span><input name="subtitle" defaultValue={room.subtitle} className="input" /></label>
          <label className="block"><span className="label">Lits / configuration</span><input name="bedInfo" defaultValue={room.bedInfo} className="input" /></label>
          <label className="block"><span className="label">Vue</span><input name="view" defaultValue={room.view} className="input" /></label>
          <label className="block"><span className="label">{isDorm ? "Nombre de lits" : "Unités réservables"}</span><input name="capacity" type="number" min={1} defaultValue={room.capacity} className="input" /></label>
          <label className="block"><span className="label">Personnes maximum</span><input name="maxGuests" type="number" min={1} defaultValue={room.maxGuests} className="input" /></label>
        </div>

        <fieldset className="rounded-xl border border-line p-4">
          <legend className="px-1 text-sm font-semibold">Tarifs (en euros)</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            <PriceField name="priceNight1p" label={isDorm ? "Nuit / pers." : "Nuit 1 pers."} value={room.priceNight1p} />
            <PriceField name="priceWeek1p" label="Semaine 1 pers." value={room.priceWeek1p} />
            <PriceField name="priceMonth1p" label="Mois 1 pers." value={room.priceMonth1p} />
            {!isDorm && (
              <>
                <PriceField name="priceNight2p" label="Nuit 2 pers." value={room.priceNight2p} />
                <PriceField name="priceWeek2p" label="Semaine 2 pers." value={room.priceWeek2p} />
                <PriceField name="priceMonth2p" label="Mois 2 pers." value={room.priceMonth2p} />
              </>
            )}
          </div>
        </fieldset>

        <label className="block"><span className="label">Description courte</span><input name="shortDesc" defaultValue={room.shortDesc} className="input" /></label>
        <label className="block"><span className="label">Description complète</span><textarea name="description" defaultValue={room.description} rows={4} className="textarea" /></label>
        <label className="block"><span className="label">Équipements (séparés par des virgules)</span><input name="amenities" defaultValue={room.amenities.join(", ")} className="input" /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={room.active} className="h-4 w-4 accent-flamboyant" /> Afficher cette chambre sur le site</label>

        <SaveBar pending={pending} state={state} />
      </form>
    </details>
  );
}
