"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, XCircle, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { todayISO, addDaysISO, eachNightISO, diffNights, formatDateFr, isoToUTC, MONTHS_FR, pad2 } from "@/lib/dates";
import type { NightOccupancy } from "@/lib/availability";
import { ManualReservationForm, type RoomChoice, type ReservationPrefill } from "./ManualReservationForm";
import { cn } from "@/lib/utils";

export type RoomBoard = { id: number; slug: string; name: string; kind: string; occ: NightOccupancy[] };

function dayClass(o: NightOccupancy | undefined, kind: string, past: boolean, selected: boolean) {
  let base = "bg-sab text-vanille/40";
  if (!past && o) {
    if (o.blocked) base = "bg-basalte text-white";
    else if (kind === "dortoir") {
      const rem = o.capacity - o.used;
      base = rem <= 0 ? "bg-flamboyant text-white" : o.used > 0 ? "bg-frangipani/70 text-basalte" : "bg-canne/25 text-basalte";
    } else base = o.full ? "bg-flamboyant text-white" : "bg-canne/25 text-basalte";
  } else if (past) base = "bg-transparent text-vanille/30";
  return cn(base, selected && "ring-2 ring-lagon ring-offset-1");
}

function dayDetail(iso: string, o: NightOccupancy | undefined, kind: string) {
  const d = formatDateFr(iso, true);
  if (!o) return `${d} : pas d'information (au-delà de la période).`;
  if (o.blocked) return `${d} : bloqué (indisponible).`;
  if (kind === "dortoir") {
    const rem = Math.max(0, o.capacity - o.used);
    return `${d} : ${o.used} lit${o.used > 1 ? "s" : ""} occupé${o.used > 1 ? "s" : ""} sur ${o.capacity}` +
      (rem === 0 ? " (dortoir complet)." : `, soit ${rem} encore libre${rem > 1 ? "s" : ""}.`);
  }
  return o.full ? `${d} : réservé (occupé).` : `${d} : disponible.`;
}

export function AvailabilityBoard({ rooms, roomChoices }: { rooms: RoomBoard[]; roomChoices: RoomChoice[] }) {
  const today = todayISO();
  const withMaps = useMemo(
    () => rooms.map((r) => ({ ...r, map: new Map(r.occ.map((o) => [o.date, o])) })),
    [rooms]
  );

  const [roomId, setRoomId] = useState<number>(rooms[0]?.id);
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);

  // Vérificateur de dates
  const [ci, setCi] = useState("");
  const [co, setCo] = useState("");
  const [addPrefill, setAddPrefill] = useState<ReservationPrefill | null>(null);
  const addRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (addPrefill) addRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [addPrefill]);

  const rangeValid = /^\d{4}-\d{2}-\d{2}$/.test(ci) && /^\d{4}-\d{2}-\d{2}$/.test(co) && co > ci;
  const results = useMemo(() => {
    if (!rangeValid) return null;
    const nights = eachNightISO(ci, co);
    return withMaps.map((r) => {
      let blocked = false, minRemaining = Infinity, unknown = false;
      for (const n of nights) {
        const o = r.map.get(n);
        if (!o) { unknown = true; continue; }
        if (o.blocked) blocked = true;
        minRemaining = Math.min(minRemaining, o.capacity - o.used);
      }
      const remaining = blocked ? 0 : minRemaining === Infinity ? 0 : Math.max(0, minRemaining);
      return { id: r.id, slug: r.slug, name: r.name, kind: r.kind, remaining, unknown };
    });
  }, [rangeValid, ci, co, withMaps]);

  const current = withMaps.find((r) => r.id === roomId) ?? withMaps[0];
  if (!current) return <p className="text-vanille">Aucun hébergement.</p>;

  const now = isoToUTC(today);
  const last = isoToUTC(addDaysISO(today, 91));
  const maxOffset = (last.getUTCFullYear() - now.getUTCFullYear()) * 12 + (last.getUTCMonth() - now.getUTCMonth());
  const view = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1));
  const vy = view.getUTCFullYear();
  const vm = view.getUTCMonth();

  const firstWeekday = (new Date(Date.UTC(vy, vm, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(vy, vm + 1, 0)).getUTCDate();
  const cells: (string | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(`${vy}-${pad2(vm + 1)}-${pad2(d)}`);

  return (
    <div className="space-y-6">
      {/* Vérificateur de dates */}
      <div className="rounded-2xl border border-line bg-kaz p-5">
        <h2 className="font-display text-lg">Vérifier une date</h2>
        <p className="mb-3 mt-0.5 text-sm text-vanille">Choisissez des dates pour voir en un coup d'œil ce qui reste libre, et ajouter une réservation directement.</p>
        <div className="grid max-w-md gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="label">Arrivée</span>
            <input type="date" min={today} max={addDaysISO(today, 91)} value={ci} onChange={(e) => { setCi(e.target.value); if (co && e.target.value >= co) setCo(""); }} className="input" />
          </label>
          <label className="block">
            <span className="label">Départ</span>
            <input type="date" min={ci ? addDaysISO(ci, 1) : addDaysISO(today, 1)} max={addDaysISO(today, 92)} value={co} onChange={(e) => setCo(e.target.value)} className="input" />
          </label>
        </div>
        {results && (
          <>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {results.map((r) => {
                if (r.unknown) return (
                  <div key={r.id} className="flex items-center justify-between rounded-xl bg-sab px-3 py-2 text-sm">
                    <span className="font-medium">{r.name}</span><span className="text-xs text-vanille">Au-delà de la période</span>
                  </div>
                );
                const free = r.remaining > 0;
                return (
                  <div key={r.id} className={cn("flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl px-3 py-2 text-sm", free ? "bg-canne/10" : "bg-flamboyant/10")}>
                    <span className="font-medium">{r.name}</span>
                    <div className="flex items-center gap-3">
                      <span className={cn("inline-flex items-center gap-1 font-semibold", free ? "text-canne" : "text-flamboyant")}>
                        {free ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                        {r.kind === "dortoir" ? (free ? `${r.remaining} lit${r.remaining > 1 ? "s" : ""} libre${r.remaining > 1 ? "s" : ""}` : "Complet") : free ? "Libre" : "Occupé"}
                      </span>
                      {free && (
                        <button
                          type="button"
                          onClick={() => setAddPrefill({ roomSlug: r.slug, checkIn: ci, checkOut: co })}
                          className="inline-flex items-center gap-1 rounded-full bg-flamboyant px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-flamboyant/90"
                        >
                          <Plus size={13} /> Ajouter
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-vanille">{diffNights(ci, co)} nuit(s), du {formatDateFr(ci)} au {formatDateFr(co)}.</p>
          </>
        )}

        {/* Formulaire d'ajout pré-rempli avec les dates vérifiées */}
        {addPrefill && (
          <div ref={addRef} className="mt-5">
            <ManualReservationForm
              key={`${addPrefill.roomSlug}-${addPrefill.checkIn}-${addPrefill.checkOut}`}
              rooms={roomChoices}
              prefill={addPrefill}
              onClose={() => setAddPrefill(null)}
            />
          </div>
        )}
      </div>

      {/* Calendrier par mois */}
      <div className="rounded-2xl border border-line bg-kaz p-5">
        <h2 className="font-display text-lg">Vue d'ensemble</h2>

        {/* Choix de l'hébergement */}
        <div className="mt-3 flex flex-wrap gap-2">
          {withMaps.map((d) => (
            <button
              key={d.id}
              onClick={() => { setRoomId(d.id); setSelected(null); }}
              className={cn("rounded-full px-3 py-1.5 text-sm font-medium transition-colors", d.id === roomId ? "bg-flamboyant text-white" : "bg-sab text-basalte hover:bg-line")}
            >
              {d.name}
            </button>
          ))}
        </div>

        {/* Navigation mois */}
        <div className="mt-4 flex items-center justify-between">
          <button
            onClick={() => { setOffset((o) => Math.max(0, o - 1)); setSelected(null); }}
            disabled={offset <= 0}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-sab text-basalte disabled:opacity-30"
            aria-label="Mois précédent"
          >
            <ChevronLeft size={22} />
          </button>
          <div className="font-display text-xl capitalize">{MONTHS_FR[vm]} {vy}</div>
          <button
            onClick={() => { setOffset((o) => Math.min(maxOffset, o + 1)); setSelected(null); }}
            disabled={offset >= maxOffset}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-sab text-basalte disabled:opacity-30"
            aria-label="Mois suivant"
          >
            <ChevronRight size={22} />
          </button>
        </div>

        {/* Grille du mois */}
        <div className="mx-auto mt-4 max-w-md">
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-vanille">
            {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => <div key={i}>{d}</div>)}
          </div>
          <div className="mt-1.5 grid grid-cols-7 gap-1.5">
            {cells.map((iso, i) => {
              if (!iso) return <div key={`e${i}`} />;
              const o = current.map.get(iso);
              const past = iso < today;
              return (
                <button
                  key={iso}
                  onClick={() => setSelected(iso)}
                  className={cn("flex aspect-square flex-col items-center justify-center rounded-lg text-sm font-semibold leading-none", dayClass(o, current.kind, past, selected === iso))}
                >
                  <span>{Number(iso.slice(8))}</span>
                  {current.kind === "dortoir" && o && !past && !o.blocked && (
                    <span className="mt-0.5 text-[10px] font-normal opacity-80">{o.used}/{o.capacity}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Détail du jour sélectionné */}
        {selected && (
          <p className="mx-auto mt-4 max-w-md rounded-xl bg-sab px-4 py-3 text-center text-sm font-medium text-basalte">
            {dayDetail(selected, current.map.get(selected), current.kind)}
          </p>
        )}

        {/* Légende */}
        <div className="mt-4 flex flex-wrap justify-center gap-4 text-xs text-vanille">
          <span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-canne/25" /> Libre</span>
          {current.kind === "dortoir" && <span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-frangipani/70" /> Partiel</span>}
          <span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-flamboyant" /> Occupé</span>
          <span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-basalte" /> Bloqué</span>
        </div>
        <p className="mt-3 text-center text-xs text-vanille">
          Touchez un jour pour voir le détail.
          {current.kind === "dortoir" && " Pour le dortoir, le chiffre indique les lits occupés sur le total."}
        </p>
      </div>
    </div>
  );
}
