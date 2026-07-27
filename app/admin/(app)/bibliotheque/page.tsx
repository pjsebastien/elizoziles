import { getAllPhotos, getAllRooms } from "@/lib/data";
import { PhotoLibrary } from "@/components/admin/PhotoLibrary";

export const dynamic = "force-dynamic";

export default async function BibliothequePage() {
  const [photos, rooms] = await Promise.all([getAllPhotos(), getAllRooms()]);
  const library = photos.filter((p) => p.category === "library");

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl md:text-3xl">Bibliothèque de photos</h1>
        <p className="mt-1 text-vanille">
          Les photos retirées du site restent ici. Réutilisez-les sur un emplacement quand vous voulez, ou
          supprimez-les définitivement.
        </p>
      </header>
      <PhotoLibrary library={library} rooms={rooms} />
    </div>
  );
}
