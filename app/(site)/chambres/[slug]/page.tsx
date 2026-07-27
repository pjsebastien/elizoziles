import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRoomBySlug, getRoomPhotos, getActiveRooms } from "@/lib/data";
import { RoomDetail } from "@/components/RoomDetail";

export async function generateStaticParams() {
  try {
    const rooms = await getActiveRooms();
    return rooms.filter((r) => r.kind !== "dortoir").map((r) => ({ slug: r.slug }));
  } catch {
    // Si la base n'est pas joignable au build, on génère les pages à la demande.
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const room = await getRoomBySlug(slug);
  if (!room) return { title: "Chambre introuvable" };
  return {
    title: `${room.name}, ${room.subtitle}`,
    description: `${room.shortDesc} À l'auberge Éliz'O Z'Îles, Piton Saint-Leu (La Réunion). Dès ${room.priceNight1p} €/nuit.`,
    alternates: { canonical: `/chambres/${room.slug}` },
  };
}

export default async function RoomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const room = await getRoomBySlug(slug);
  if (!room || !room.active || room.kind === "dortoir") notFound();
  const photos = await getRoomPhotos(room.id);
  return <RoomDetail room={room} photos={photos} backHref="/chambres" backLabel="Toutes les chambres" />;
}
