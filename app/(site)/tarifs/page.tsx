import type { Metadata } from "next";
import Link from "next/link";
import { Info, CalendarCheck } from "lucide-react";
import { getActiveRooms, getSettings } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Tarifs",
  description:
    "Tarifs de l'auberge de jeunesse Éliz'O Z'Îles à Piton Saint-Leu, La Réunion : dortoir dès 19 €, chambres de 26 à 42 €/nuit. Tarifs dégressifs à la semaine et au mois.",
  alternates: { canonical: "/tarifs" },
};

function Price({ n }: { n: number | null | undefined }) {
  if (n == null) return <span className="text-vanille/50">·</span>;
  return <span className="font-semibold text-basalte">{n} €</span>;
}

export default async function TarifsPage() {
  const [rooms, s] = await Promise.all([getActiveRooms(), getSettings()]);

  return (
    <>
      <PageHeader
        eyebrow="Tarifs"
        title="Choisissez l'option qui convient à votre budget"
        subtitle="Des prix honnêtes, dégressifs selon la durée. Aucun paiement en ligne : vous réglez sur place."
      />

      <section className="section">
        <div className="u-container">
          <div className="overflow-hidden rounded-2xl border border-line">
            {/* En-tête (desktop) */}
            <div className="hidden bg-sab px-6 py-3 text-xs font-semibold uppercase tracking-wider text-vanille sm:grid sm:grid-cols-[1.6fr_1fr_1fr_1fr]">
              <span>Hébergement</span>
              <span className="text-right">Nuit</span>
              <span className="text-right">Semaine</span>
              <span className="text-right">Mois</span>
            </div>

            <div className="divide-y divide-line">
              {rooms.map((room) => {
                const isDorm = room.kind === "dortoir";
                return (
                  <div key={room.id} className="px-6 py-5">
                    <div className="sm:grid sm:grid-cols-[1.6fr_1fr_1fr_1fr] sm:items-center">
                      <div>
                        <Link href={isDorm ? "/dortoir" : `/chambres/${room.slug}`} className="font-display text-lg hover:text-flamboyant">
                          {room.name}
                        </Link>
                        <p className="text-sm text-vanille">{room.subtitle}</p>
                      </div>
                      {/* Ligne 1 personne / par personne */}
                      <PriceCell label="Nuit" value={room.priceNight1p} />
                      <PriceCell label="Semaine" value={room.priceWeek1p} />
                      <PriceCell label="Mois" value={room.priceMonth1p} note={isDorm ? "par pers." : "1 pers."} />
                    </div>

                    {!isDorm && room.priceNight2p != null && (
                      <div className="mt-2 border-t border-dashed border-line pt-2 text-sm sm:grid sm:grid-cols-[1.6fr_1fr_1fr_1fr] sm:items-center">
                        <span className="text-vanille">Pour 2 personnes</span>
                        <PriceCell label="Nuit" value={room.priceNight2p} small />
                        <PriceCell label="Semaine" value={room.priceWeek2p} small />
                        <PriceCell label="Mois" value={room.priceMonth2p} small />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-sab p-6 text-sm text-vanille">
              <div className="mb-2 flex items-center gap-2 font-semibold text-basalte">
                <Info size={16} /> À noter
              </div>
              <ul className="space-y-1.5">
                <li>Les tarifs indiqués sont pour 1 personne (supplément pour 2 personnes en chambre double).</li>
                <li>Les prix sont dégressifs selon la durée du séjour.</li>
                {s.tourist_tax && <li>{s.tourist_tax}</li>}
                {s.deposit_rule && <li>{s.deposit_rule}</li>}
              </ul>
            </div>
            <div className="flex flex-col items-start justify-center rounded-2xl border border-line bg-kaz p-6">
              <h2 className="font-display text-xl">Prêt à réserver ?</h2>
              <p className="mt-1 text-sm text-vanille">Vérifiez les disponibilités en temps réel et envoyez votre demande.</p>
              <Link href="/reservation" className="btn btn-primary mt-4">
                <CalendarCheck size={18} /> Réserver un séjour
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function PriceCell({
  label,
  value,
  note,
  small,
}: {
  label: string;
  value: number | null | undefined;
  note?: string;
  small?: boolean;
}) {
  return (
    <div className={`flex items-baseline justify-between sm:block sm:text-right ${small ? "text-sm" : ""}`}>
      <span className="text-xs text-vanille sm:hidden">{label}</span>
      <span>
        <Price n={value} />
        {note && <span className="ml-1 hidden text-xs text-vanille sm:inline">{note}</span>}
      </span>
    </div>
  );
}
