import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getActiveRooms, getAllPhotos } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";
import { RoomCard } from "@/components/RoomCard";

export const metadata: Metadata = {
  title: "Les chambres vue mer",
  description:
    "Les 4 chambres vue mer de l'auberge Éliz'O Z'Îles à Piton Saint-Leu : simple, double, lits jumeaux et chambre avec balcon, dès 26 €/nuit.",
  alternates: { canonical: "/chambres" },
};

export default async function ChambresPage() {
  const [rooms, photos] = await Promise.all([getActiveRooms(), getAllPhotos()]);
  const chambres = rooms.filter((r) => r.kind !== "dortoir");
  const dortoir = rooms.find((r) => r.kind === "dortoir");
  const roomPhoto = (id: number) => photos.find((p) => p.roomId === id) || null;

  return (
    <>
      <PageHeader
        eyebrow="Où dormir"
        title="Nos chambres vue mer"
        subtitle="Quatre chambres dans la case créole, toutes tournées vers l'océan Indien. Simples, lumineuses et chaleureuses, à vous de choisir."
      />
      <section className="section">
        <div className="u-container">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {chambres.map((room) => (
              <RoomCard key={room.id} room={room} photo={roomPhoto(room.id)} />
            ))}
          </div>

          {dortoir && (
            <Link
              href="/dortoir"
              className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-[#48632e] p-7 text-white transition-transform hover:-translate-y-0.5 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-frangipani">Petit budget</p>
                <h2 className="mt-1 font-display text-2xl">Et pour les backpackers : le dortoir mixte</h2>
                <p className="mt-1 text-white/80">Un lit dès {dortoir.priceNight1p} € la nuit, l'ambiance conviviale en plus.</p>
              </div>
              <span className="btn bg-white text-[#48632e] hover:bg-white/90">
                Voir le dortoir <ArrowRight size={17} />
              </span>
            </Link>
          )}
        </div>
      </section>
    </>
  );
}
