import Link from "next/link";
import { getAllReviews, getSettings } from "@/lib/data";
import { ReviewManager } from "@/components/admin/ReviewManager";

export const dynamic = "force-dynamic";

export default async function AvisPage() {
  const [items, s] = await Promise.all([getAllReviews(), getSettings()]);
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl md:text-3xl">Avis clients</h1>
        <p className="mt-1 text-vanille">Ajoutez, modifiez ou masquez les avis affichés sur le site.</p>
      </header>
      <div className="rounded-xl bg-sab p-4 text-sm text-vanille">
        Les notes globales (Google {s.google_rating || "n/c"}, Tripadvisor {s.tripadvisor_rating || "n/c"}) se
        modifient dans <Link href="/admin/parametres" className="link-gold">Paramètres</Link>.
      </div>
      <ReviewManager items={items} />
    </div>
  );
}
