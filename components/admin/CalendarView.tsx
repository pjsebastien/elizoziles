"use client";
import { useState } from "react";
import { MONTHS_FR, pad2 } from "@/lib/dates";
import type { NightOccupancy } from "@/lib/availability";
import { cn } from "@/lib/utils";

export type RoomCalendar = { id: number; name: string; kind: string; occ: NightOccupancy[] };

function getMonths(startIso: string, endIso: string) {
  const out: { year: number; month: number; key: string }[] = [];
  let y = Number(startIso.slice(0, 4));
  let m = Number(startIso.slice(5, 7)) - 1;
  const ey = Number(endIso.slice(0, 4));
  const em = Number(endIso.slice(5, 7)) - 1;
  let guard = 0;
  while ((y < ey || (y === ey && m <= em)) && guard < 24) {
    out.push({ year: y, month: m, key: `${y}-${m}` });
    m++;
    if (m > 11) { m = 0; y++; }
    guard++;
  }
  return out;
}

function Legend({ cls, label }: { cls: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("h-3 w-3 rounded", cls)} /> {label}
    </span>
  );
}

export function CalendarView({ data }: { data: RoomCalendar[] }) {
  const [roomId, setRoomId] = useState<number>(data[0]?.id);
  const current = data.find((d) => d.id === roomId) ?? data[0];
  if (!current) return <p className="text-vanille">Aucun hébergement.</p>;

  const occByDate = new Map(current.occ.map((o) => [o.date, o]));
  const dates = current.occ.map((o) => o.date);
  const months = getMonths(dates[0], dates[dates.length - 1]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {data.map((d) => (
          <button
            key={d.id}
            onClick={() => setRoomId(d.id)}
            className={cn(
              "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
              d.id === roomId ? "bg-flamboyant text-white" : "bg-sab text-basalte hover:bg-line"
            )}
          >
            {d.name}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-vanille">
        <Legend cls="bg-canne/25" label="Disponible" />
        {current.kind === "dortoir" && <Legend cls="bg-frangipani/40" label="Partiellement pris" />}
        <Legend cls="bg-flamboyant/25" label="Complet / réservé" />
        <Legend cls="bg-basalte/20" label="Bloqué" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {months.map((mo) => (
          <MonthGrid key={mo.key} year={mo.year} month={mo.month} occByDate={occByDate} kind={current.kind} />
        ))}
      </div>
    </div>
  );
}

function MonthGrid({
  year, month, occByDate, kind,
}: {
  year: number; month: number; occByDate: Map<string, NightOccupancy>; kind: string;
}) {
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const firstWeekday = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7; // lundi = 0
  const cells: (string | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(`${year}-${pad2(month + 1)}-${pad2(d)}`);

  return (
    <div className="rounded-2xl border border-line bg-kaz p-3">
      <div className="mb-2 text-center font-display capitalize">{MONTHS_FR[month]} {year}</div>
      <div className="grid grid-cols-7 gap-1 text-center text-[0.65rem] text-vanille">
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => <div key={i}>{d}</div>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((iso, i) =>
          iso ? <DayCell key={iso} iso={iso} occ={occByDate.get(iso)} kind={kind} /> : <div key={`e${i}`} />
        )}
      </div>
    </div>
  );
}

function DayCell({ iso, occ, kind }: { iso: string; occ?: NightOccupancy; kind: string }) {
  const day = Number(iso.slice(8));
  let cls = "bg-sab text-vanille/40";
  let title = "";
  if (occ) {
    if (occ.blocked) { cls = "bg-basalte/20 text-basalte/60"; title = "Bloqué"; }
    else if (occ.full) { cls = "bg-flamboyant/25 text-flamboyant"; title = "Complet"; }
    else if (kind === "dortoir" && occ.used > 0) { cls = "bg-frangipani/40 text-[#7a5c10]"; title = `${occ.used}/${occ.capacity} lits pris`; }
    else { cls = "bg-canne/25 text-canne"; title = kind === "dortoir" ? `${occ.used}/${occ.capacity} lits pris` : "Disponible"; }
  }
  return (
    <div className={cn("flex aspect-square items-center justify-center rounded-md text-xs font-medium", cls)} title={title}>
      {day}
    </div>
  );
}
