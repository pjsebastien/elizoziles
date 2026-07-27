"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, BedDouble, Users, Search } from "lucide-react";
import { todayISO, addDaysISO } from "@/lib/dates";
import { cn } from "@/lib/utils";

interface RoomOption {
  slug: string;
  name: string;
  subtitle?: string;
}

export function BookingBar({
  rooms,
  variant = "hero",
}: {
  rooms: RoomOption[];
  variant?: "hero" | "inline";
}) {
  const router = useRouter();
  const today = todayISO();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [room, setRoom] = useState("");
  const [guests, setGuests] = useState(1);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const p = new URLSearchParams();
    if (checkIn) p.set("checkIn", checkIn);
    if (checkOut) p.set("checkOut", checkOut);
    if (room) p.set("room", room);
    p.set("adults", String(guests));
    router.push(`/reservation?${p.toString()}`);
  }

  const minCheckout = checkIn ? addDaysISO(checkIn, 1) : addDaysISO(today, 1);

  return (
    <form
      onSubmit={submit}
      className={cn(
        "w-full rounded-2xl bg-white/95 p-2.5 shadow-float ring-1 ring-black/5 backdrop-blur",
        variant === "hero" ? "" : "border border-line"
      )}
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.3fr_0.9fr_auto] lg:gap-0 lg:divide-x lg:divide-line">
        <Field icon={<CalendarDays size={18} />} label="Arrivée" className="lg:pr-3">
          <input
            type="date"
            required
            min={today}
            value={checkIn}
            onChange={(e) => {
              setCheckIn(e.target.value);
              if (checkOut && e.target.value >= checkOut) setCheckOut("");
            }}
            className="w-full bg-transparent text-[0.95rem] font-medium text-basalte outline-none"
          />
        </Field>

        <Field icon={<CalendarDays size={18} />} label="Départ" className="lg:px-3">
          <input
            type="date"
            required
            min={minCheckout}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full bg-transparent text-[0.95rem] font-medium text-basalte outline-none"
          />
        </Field>

        <Field icon={<BedDouble size={18} />} label="Hébergement" className="lg:px-3">
          <select
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            className="w-full bg-transparent text-[0.95rem] font-medium text-basalte outline-none"
          >
            <option value="">Peu importe</option>
            {rooms.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.name}
              </option>
            ))}
          </select>
        </Field>

        <Field icon={<Users size={18} />} label="Voyageurs" className="lg:px-3">
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full bg-transparent text-[0.95rem] font-medium text-basalte outline-none"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n} {n > 1 ? "personnes" : "personne"}
              </option>
            ))}
          </select>
        </Field>

        <div className="flex items-stretch lg:pl-3">
          <button type="submit" className="btn btn-primary w-full lg:w-auto lg:h-full lg:px-6">
            <Search size={18} />
            <span className="lg:sr-only xl:not-sr-only">Vérifier les disponibilités</span>
          </button>
        </div>
      </div>
    </form>
  );
}

function Field({
  icon,
  label,
  children,
  className,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-sab/60 lg:rounded-none", className)}>
      <span className="text-lagon">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[0.7rem] font-semibold uppercase tracking-wider text-vanille">
          {label}
        </span>
        {children}
      </span>
    </label>
  );
}
