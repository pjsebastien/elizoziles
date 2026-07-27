import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRoomBySlug, getRoomPhotos } from "@/lib/data";
import { RoomDetail } from "@/components/RoomDetail";

export const metadata: Metadata = {
  title: "Le dortoir mixte, hébergement petit budget",
  description:
    "Le dortoir mixte de l'auberge Éliz'O Z'Îles à Piton Saint-Leu : un lit dès 19 €/nuit, l'idéal pour voyager pas cher à La Réunion et rencontrer d'autres backpackers.",
  alternates: { canonical: "/dortoir" },
};

export default async function DortoirPage() {
  const room = await getRoomBySlug("dortoir");
  if (!room || !room.active) notFound();
  const photos = await getRoomPhotos(room.id);
  return <RoomDetail room={room} photos={photos} backHref="/chambres" backLabel="Voir les chambres" />;
}
