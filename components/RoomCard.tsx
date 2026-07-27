import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SmartImage } from "./SmartImage";
import type { Room, Photo } from "@/lib/db/schema";

export function RoomCard({ room, photo }: { room: Room; photo?: Photo | null }) {
  const href = room.slug === "dortoir" ? "/dortoir" : `/chambres/${room.slug}`;
  return (
    <Link
      href={href}
      className="card group flex flex-col transition-all duration-200 hover:-translate-y-1 hover:shadow-warm"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <SmartImage
          src={photo?.url}
          alt={photo?.alt || `${room.name}, ${room.subtitle}`}
          fill
          sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 33vw"
          className="transition-transform duration-[600ms] group-hover:scale-[1.06]"
          label={room.name}
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-sm font-semibold text-flamboyant shadow-sm">
          dès {room.priceNight1p} €<span className="font-normal text-vanille"> / nuit</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl leading-snug">{room.name}</h3>
        <p className="mt-1 text-sm text-vanille">{room.subtitle}</p>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-basalte/80">{room.shortDesc}</p>
        {room.amenities?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {room.amenities.slice(0, 3).map((a) => (
              <span key={a} className="rounded-full bg-sab px-2.5 py-1 text-xs text-vanille">
                {a}
              </span>
            ))}
          </div>
        )}
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-lagon transition-all group-hover:gap-2.5">
          Découvrir <ArrowRight size={16} />
        </span>
      </div>
    </Link>
  );
}
