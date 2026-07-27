"use client";
import { useMemo, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { todayISO, addDaysISO, eachNightISO, diffNights, formatDateFr, isoToUTC, DAYS_FR } from "@/lib/dates";
import type { NightOccupancy } from "@/lib/availability";
import { cn } from "@/lib/utils";

export type RoomBoard = { id: number; name: string; kind: string; occ: NightOccupancy[] };

export function AvailabilityBoard({ rooms, daysToShow = 60 }: { rooms: RoomBoard[]; daysToShow?: number }) {
  const today = todayISO();
  const withMaps = useMemo(
    () => rooms.map((r) => ({ ...r, map: new Map(r.occ.map((o) => [o.date, o])) })),
    [rooms]
  );
  const days = useMemo(() => eachNightISO(today, addDaysISO(today, daysToShow)), [today, daysToShow]);

  const [ci, setCi] = useState("");
  const [co, setCo] = useState("");
  const rangeValid = /^\d{4}-\d{2}-\d{2}$/.test(ci) && /^\d{4}-\d{2}-\d{2}$/.test(co) && co > ci;

  const results = useMemo(() => {
    if (!rangeValid) return null;
    const nights = eachNightISO(ci, co);
    return withMaps.map((r) => {
      let blocked = false;
      let minRemaining = Infinity;
      let unknown = false;
      for (const n of nights) {
        const o = r.map.get(n);
        if (!o) { unknown = true; continue; }
        if (o.blocked) blocked = true;
        minRemaining = Math.min(minRemaining, o.capacity - o.used);
      }
      const remaining = blocked ? 0 : minRemaining === Infinity ? 0 : Math.max(0, minRemaining);
      return { id: r.id, name: r.name, kind: r.kind, remaining, unknown };
    });
  }, [rangeValid, ci, co, withMaps]);

  return (
    <div className="space-y-6">
      {/* Vérificateur de dates */}
      <div className="rounded-2xl border border-line bg-kaz p-5">
        <h2 className="font-display text-lg">Vérifier une date</h2>
        <p className="mb-3 mt-0.5 text-sm text-vanille">
          Choisissez des dates pour voir en un coup d'œil ce qui reste libre.
        </p>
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
                if (r.unknown) {
                  return (
                    <div key={r.id} className="flex items-center justify-between rounded-xl bg-sab px-3 py-2 text-sm">
                      <span className="font-medium">{r.name}</span>
                      <span className="text-xs text-vanille">Au-delà de la période affichée</span>
                    </div>
                  );
                }
                const free = r.remaining > 0;
                return (
                  <div key={r.id} className={cn("flex items-center justify-between rounded-xl px-3 py-2 text-sm", free ? "bg-canne/10" : "bg-flamboyant/10")}>
                    <span className="font-medium">{r.name}</span>
                    <span className={cn("inline-flex items-center gap-1 font-semibold", free ? "text-canne" : "text-flamboyant")}>
                      {free ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                      {r.kind === "dortoir"
                        ? free
                          ? `${r.remaining} lit${r.remaining > 1 ? "s" : ""} libre${r.remaining > 1 ? "s" : ""}`
                          : "Complet"
                        : free
                          ? "Libre"
                          : "Occupé"}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-vanille">
              {diffNights(ci, co)} nuit(s), du {formatDateFr(ci)} au {formatDateFr(co)}.
            </p>
          </>
        )}
      </div>

      {/* Vue d'ensemble (matrice) */}
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg">Vue d'ensemble</h2>
          <div className="flex flex-wrap gap-3 text-xs text-vanille">
            <span className="inline-flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-canne/30" /> Libre</span>
            <span className="inline-flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-flamboyant" /> Occupé</span>
            <span className="inline-flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-basalte" /> Bloqué</span>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-line bg-kaz">
          <table className="border-collapse">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 bg-kaz p-2" />
                {days.map((d) => (
                  <th key={d} className={cn("min-w-[28px] p-1 text-center text-[0.6rem] font-medium text-vanille", d === today && "text-flamboyant")}>
                    <div className="uppercase">{DAYS_FR[isoToUTC(d).getUTCDay()][0]}</div>
                    <div>{Number(d.slice(8))}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {withMaps.map((r) => (
                <tr key={r.id}>
                  <td className="sticky left-0 z-10 whitespace-nowrap border-r border-line bg-kaz p-2 text-xs font-medium">{r.name}</td>
                  {days.map((d) => (
                    <td key={d} className="p-0.5">
                      <Cell o={r.map.get(d)} kind={r.kind} today={d === today} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-vanille">
          Faites défiler vers la droite pour voir plus loin. Pour le dortoir, le chiffre indique les lits encore libres.
        </p>
      </div>
    </div>
  );
}

function Cell({ o, kind, today }: { o?: NightOccupancy; kind: string; today: boolean }) {
  let cls = "bg-sab";
  let label = "";
  if (o) {
    if (o.blocked) { cls = "bg-basalte text-white/80"; label = "×"; }
    else if (kind === "dortoir") {
      const rem = Math.max(0, o.capacity - o.used);
      label = String(rem);
      cls = rem === 0 ? "bg-flamboyant text-white" : rem < o.capacity ? "bg-frangipani/70 text-basalte" : "bg-canne/25 text-canne";
    } else {
      cls = o.full ? "bg-flamboyant text-white" : "bg-canne/25";
    }
  }
  return (
    <div className={cn("flex h-7 min-w-[26px] items-center justify-center rounded text-[0.6rem] font-bold", cls, today && "ring-2 ring-flamboyant")}>
      {label}
    </div>
  );
}
