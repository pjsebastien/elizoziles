import type { Metadata } from "next";
import { CalendarSearch, Send, HeartHandshake, Phone, MessageCircle, Info } from "lucide-react";
import { getActiveRooms, getContent, getSettings } from "@/lib/data";
import { ReservationForm, type RoomChoice } from "@/components/ReservationForm";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Réserver un séjour",
  description:
    "Vérifiez les disponibilités de l'auberge Éliz'O Z'Îles à Piton Saint-Leu et envoyez votre demande. Sans paiement en ligne, réponse rapide d'Elise.",
  alternates: { canonical: "/reservation" },
};

export default async function ReservationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const [rooms, c, s] = await Promise.all([getActiveRooms(), getContent(), getSettings()]);

  const choices: RoomChoice[] = rooms.map((r) => ({
    slug: r.slug,
    name: r.name,
    subtitle: r.subtitle,
    maxGuests: r.maxGuests,
    priceNight1p: r.priceNight1p,
    priceNight2p: r.priceNight2p,
    kind: r.kind,
  }));

  const initial = {
    room: sp.room,
    checkIn: sp.checkIn,
    checkOut: sp.checkOut,
    adults: sp.adults ? Number(sp.adults) : undefined,
    children: sp.children ? Number(sp.children) : undefined,
  };

  const steps = [
    { icon: CalendarSearch, title: "1. Choisissez", desc: "Un hébergement et vos dates, la disponibilité s'affiche en direct." },
    { icon: Send, title: "2. Envoyez", desc: "Vous remplissez vos coordonnées et envoyez votre demande." },
    { icon: HeartHandshake, title: "3. Elise confirme", desc: "Vous recevez un e-mail dès qu'Elise valide votre séjour." },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Réservation"
        title={c["reservation.intro.title"] || "Vérifiez les disponibilités"}
        subtitle={c["reservation.intro.text"]}
      />
      <section className="section">
        <div className="u-container grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:gap-14">
          <div className="max-w-2xl">
            <ReservationForm rooms={choices} initial={initial} phone={s.phone_mobile} />
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="card p-6">
              <h2 className="font-display text-lg">Comment ça marche</h2>
              <ul className="mt-4 space-y-4">
                {steps.map((st) => (
                  <li key={st.title} className="flex gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lagon/10 text-lagon">
                      <st.icon size={18} />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-basalte">{st.title}</span>
                      <span className="block text-sm text-vanille">{st.desc}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card p-6">
              <h2 className="font-display text-lg">Un doute ? Appelez Elise</h2>
              <p className="mt-2 text-sm text-vanille">On répond avec plaisir, 7j/7.</p>
              <div className="mt-4 space-y-2">
                {s.phone_mobile && (
                  <a href={`tel:${s.phone_mobile.replace(/\s/g, "")}`} className="flex items-center gap-2.5 font-semibold text-lagon">
                    <Phone size={17} /> {s.phone_mobile}
                  </a>
                )}
                {s.whatsapp && (
                  <a href={`https://wa.me/262${s.whatsapp.replace(/^0/, "").replace(/\s/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 font-semibold text-lagon">
                    <MessageCircle size={17} /> WhatsApp
                  </a>
                )}
              </div>
            </div>

            {(s.tourist_tax || s.deposit_rule) && (
              <div className="rounded-2xl border border-line bg-sab p-6 text-sm text-vanille">
                <div className="mb-2 flex items-center gap-2 font-semibold text-basalte">
                  <Info size={16} /> Bon à savoir
                </div>
                {s.tourist_tax && <p className="mb-2">{s.tourist_tax}</p>}
                {s.deposit_rule && <p>{s.deposit_rule}</p>}
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
