import { getAllPhotos, getAllRooms } from "@/lib/data";
import { PhotosManager } from "@/components/admin/PhotosManager";

export const dynamic = "force-dynamic";

export default async function PhotosPage() {
  const [photos, rooms] = await Promise.all([getAllPhotos(), getAllRooms()]);
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl md:text-3xl">Photos</h1>
        <p className="mt-1 text-vanille">
          Importez vos photos sans vous soucier de la taille : le cadrage au bon format est imposé
          automatiquement, vous n'avez qu'à zoomer et déplacer.
        </p>
      </header>
      <PhotosManager photos={photos} rooms={rooms} />
    </div>
  );
}
