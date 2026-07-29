"use client";
import { useEffect, useMemo, useState } from "react";
import { useActionState } from "react";
import { CheckCircle2, XCircle, Loader2, CalendarCheck, Phone } from "lucide-react";
import { submitReservation, type ReservationState } from "@/app/(site)/reservation/actions";
import { todayISO, addDaysISO, diffNights, formatDateFr } from "@/lib/dates";
import { cn } from "@/lib/utils";

export interface RoomChoice {
  slug: string;
  name: string;
  subtitle: string;
  maxGuests: number;
  priceNight1p: number;
  priceNight2p: number | null;
  kind: string;
}

interface Props {
  rooms: RoomChoice[];
  initial: {
    room?: string;
    checkIn?: string;
    checkOut?: string;
    adults?: number;
    children?: number;
  };
  phone?: string;
}

type Avail =
  | { status: "idle" | "loading" }
  | { status: "ok"; reason?: string }
  | { status: "full"; reason?: string }
  | { status: "error"; reason?: string };

export function ReservationForm({ rooms, initial, phone }: Props) {
  const today = todayISO();
  const [roomSlug, setRoomSlug] = useState(initial.room && rooms.some(r => r.slug === initial.room) ? initial.room : rooms[0]?.slug || "");
  const [checkIn, setCheckIn] = useState(initial.checkIn || "");
  const [checkOut, setCheckOut] = useState(initial.checkOut || "");
  const [adults, setAdults] = useState(initial.adults || 1);
  const [children, setChildren] = useState(initial.children || 0);
  const [avail, setAvail] = useState<Avail>({ status: "idle" });
  const [ts, setTs] = useState(0);
  useEffect(() => setTs(Date.now()), []);

  const [state, formAction, pending] = useActionState<ReservationState, FormData>(
    submitReservation,
    { status: "idle" }
  );

  const room = useMemo(() => rooms.find((r) => r.slug === roomSlug), [rooms, roomSlug]);
  const maxGuests = room?.maxGuests ?? 6;

  // Ajuste les voyageurs si on dépasse la capacité de l'hébergement choisi.
  useEffect(() => {
    if (adults > maxGuests) setAdults(maxGuests);
    if (adults + children > maxGuests) setChildren(Math.max(0, maxGuests - adults));
  }, [maxGuests, adults, children]);

  const datesValid = /^\d{4}-\d{2}-\d{2}$/.test(checkIn) && /^\d{4}-\d{2}-\d{2}$/.test(checkOut) && checkOut > checkIn;
  const nights = datesValid ? diffNights(checkIn, checkOut) : 0;

  // Vérification de disponibilité en temps réel.
  useEffect(() => {
    if (!roomSlug || !datesValid) {
      setAvail({ status: "idle" });
      return;
    }
    let cancelled = false;
    setAvail({ status: "loading" });
    const t = setTimeout(async () => {
      try {
        const p = new URLSearchParams({ room: roomSlug, checkIn, checkOut, guests: String(adults + children) });
        const res = await fetch(`/api/availability?${p.toString()}`);
        const data = await res.json();
        if (cancelled) return;
        if (data.ok && data.available) setAvail({ status: "ok" });
        else if (data.ok) setAvail({ status: "full", reason: data.reason });
        else setAvail({ status: "error", reason: data.error });
      } catch {
        if (!cancelled) setAvail({ status: "error" });
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [roomSlug, checkIn, checkOut, adults, children, datesValid]);

  // Écran de confirmation.
  if (state.status === "success") {
    return (
      <div className="rounded-2xl border border-line bg-kaz p-8 text-center shadow-card">
        <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-canne/15 text-canne">
          <CheckCircle2 size={36} />
        </div>
        <h2 className="font-display text-2xl">Votre demande est envoyée&nbsp;!</h2>
        <p className="mx-auto mt-3 max-w-md text-vanille">
          Merci&nbsp;! Nous avons bien reçu votre demande{room ? ` pour ${room.name}` : ""}
          {datesValid ? `, du ${formatDateFr(checkIn)} au ${formatDateFr(checkOut)}` : ""}. Vous
          allez recevoir un e-mail de confirmation de réception. <strong>Elise vous recontacte
          personnellement</strong> pour valider votre séjour.
        </p>
        <p className="mt-4 text-sm text-vanille">
          Un imprévu ? Appelez-nous {phone ? <a href={`tel:${phone.replace(/\s/g, "")}`} className="link-gold">au {phone}</a> : null}.
        </p>
      </div>
    );
  }

  const submitDisabled = pending || avail.status === "full" || avail.status === "loading" || !datesValid;

  return (
    <form action={formAction} className="space-y-7">
      {/* Anti-robots : honeypot + horodatage (piège temporel) */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <input type="hidden" name="ts" value={ts} />

      {/* --- Votre séjour --- */}
      <fieldset className="space-y-4">
        <legend className="mb-2 font-display text-xl">Votre séjour</legend>

        <div>
          <label className="label" htmlFor="roomSlug">Hébergement souhaité</label>
          <select id="roomSlug" name="roomSlug" className="select" value={roomSlug} onChange={(e) => setRoomSlug(e.target.value)}>
            {rooms.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.name}, {r.subtitle} (dès {r.priceNight1p} €)
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="checkIn">Date d'arrivée</label>
            <input id="checkIn" name="checkIn" type="date" required min={today} className="input" value={checkIn}
              onChange={(e) => { setCheckIn(e.target.value); if (checkOut && e.target.value >= checkOut) setCheckOut(""); }} />
          </div>
          <div>
            <label className="label" htmlFor="checkOut">Date de départ</label>
            <input id="checkOut" name="checkOut" type="date" required min={checkIn ? addDaysISO(checkIn, 1) : addDaysISO(today, 1)} className="input" value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="adults">Nombre d'adultes</label>
            <select id="adults" name="adults" className="select" value={adults} onChange={(e) => setAdults(Number(e.target.value))}>
              {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="children">Nombre d'enfants</label>
            <select id="children" name="children" className="select" value={children} onChange={(e) => setChildren(Number(e.target.value))}>
              {Array.from({ length: Math.max(1, maxGuests - adults + 1) }, (_, i) => i).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Bandeau disponibilité temps réel */}
        <AvailabilityBanner avail={avail} nights={nights} room={room} guests={adults + children} phone={phone} />
      </fieldset>

      {/* --- Vos coordonnées --- */}
      <fieldset className="space-y-4">
        <legend className="mb-2 font-display text-xl">Vos coordonnées</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="firstName">Prénom</label>
            <input id="firstName" name="firstName" required maxLength={80} className="input" autoComplete="given-name" />
          </div>
          <div>
            <label className="label" htmlFor="lastName">Nom</label>
            <input id="lastName" name="lastName" required maxLength={80} className="input" autoComplete="family-name" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="email">E-mail</label>
            <input id="email" name="email" type="email" required className="input" autoComplete="email" inputMode="email" />
          </div>
          <div>
            <label className="label" htmlFor="phone">Téléphone</label>
            <input id="phone" name="phone" type="tel" required className="input" autoComplete="tel" inputMode="tel" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="specialRequest">Demande spéciale ou information complémentaire <span className="font-normal text-vanille">(facultatif)</span></label>
          <textarea id="specialRequest" name="specialRequest" rows={3} maxLength={2000} className="textarea" placeholder="Heure d'arrivée, questions, besoins particuliers…" />
        </div>
      </fieldset>

      {/* --- Consentement + envoi --- */}
      <div className="space-y-4">
        <label className="flex items-start gap-3 text-sm text-vanille">
          <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-flamboyant" />
          <span>J'accepte que mes informations soient utilisées pour traiter ma demande de réservation, conformément à la <a href="/politique-de-confidentialite" className="link-gold" target="_blank" rel="noopener noreferrer">politique de confidentialité</a>.</span>
        </label>

        {state.status === "error" && (
          <p className="rounded-xl bg-flamboyant/10 px-4 py-3 text-sm font-medium text-flamboyant">{state.message}</p>
        )}
        {state.status === "unavailable" && (
          <p className="rounded-xl bg-flamboyant/10 px-4 py-3 text-sm font-medium text-flamboyant">
            {state.message} Essayez d'autres dates{phone ? <> ou appelez le <a href={`tel:${phone.replace(/\s/g, "")}`} className="underline">{phone}</a></> : null}.
          </p>
        )}

        <button type="submit" disabled={submitDisabled} className={cn("btn btn-primary btn-lg btn-block", submitDisabled && "cursor-not-allowed opacity-60")}>
          {pending ? (<><Loader2 size={18} className="animate-spin" /> Envoi…</>) : (<><CalendarCheck size={18} /> Envoyer ma demande</>)}
        </button>
        <p className="text-center text-xs text-vanille">
          Ce n'est pas un paiement en ligne. Elise vous confirme par e-mail, le règlement se fait sur place.
        </p>
      </div>
    </form>
  );
}

function AvailabilityBanner({
  avail, nights, room, guests, phone,
}: {
  avail: Avail;
  nights: number;
  room?: RoomChoice;
  guests: number;
  phone?: string;
}) {
  if (avail.status === "idle") {
    return (
      <p className="rounded-xl bg-sab px-4 py-3 text-sm text-vanille">
        Choisissez un hébergement et vos dates pour voir la disponibilité en temps réel.
      </p>
    );
  }
  if (avail.status === "loading") {
    return (
      <p className="flex items-center gap-2 rounded-xl bg-sab px-4 py-3 text-sm text-vanille">
        <Loader2 size={16} className="animate-spin" /> Vérification des disponibilités…
      </p>
    );
  }
  if (avail.status === "ok") {
    const price = room ? (guests >= 2 && room.priceNight2p ? room.priceNight2p : room.priceNight1p) : 0;
    return (
      <div className="flex items-start gap-3 rounded-xl bg-canne/10 px-4 py-3 text-sm text-canne">
        <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
        <span className="text-basalte">
          <strong className="text-canne">Disponible</strong> sur ces dates, {nights} nuit{nights > 1 ? "s" : ""}
          {room ? <> · à partir de <strong>{price} €</strong>/nuit</> : null}.
        </span>
      </div>
    );
  }
  if (avail.status === "full") {
    return (
      <div className="flex items-start gap-3 rounded-xl bg-flamboyant/10 px-4 py-3 text-sm">
        <XCircle size={18} className="mt-0.5 shrink-0 text-flamboyant" />
        <span className="text-basalte">
          <strong className="text-flamboyant">{avail.reason || "Complet sur ces dates."}</strong> Essayez d'autres dates
          {phone ? <> ou appelez le <a href={`tel:${phone.replace(/\s/g, "")}`} className="link-gold">{phone}</a></> : null}.
        </span>
      </div>
    );
  }
  return (
    <p className="rounded-xl bg-sab px-4 py-3 text-sm text-vanille">
      Impossible de vérifier la disponibilité pour le moment. Vous pouvez tout de même envoyer votre demande.
    </p>
  );
}
