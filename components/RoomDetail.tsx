import Link from "next/link";
import { ArrowLeft, Check, BedDouble, Eye, Users, CalendarCheck } from "lucide-react";
import { SmartImage } from "./SmartImage";
import { JsonLd } from "./JsonLd";
import { cn } from "@/lib/utils";
import type { Room, Photo } from "@/lib/db/schema";

function PriceRow({ label, night, week, month }: { label: string; night?: number | null; week?: number | null; month?: number | null }) {
  if (night == null) return null;
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line py-2.5 text-sm last:border-0">
      <span className="text-vanille">{label}</span>
      <span className="text-right">
        <strong className="text-base text-basalte">{night} €</strong>
        <span className="text-vanille"> / nuit</span>
        {(week || month) && (
          <span className="block text-xs text-vanille">
            {week ? `${week} € / sem.` : ""}{week && month ? " · " : ""}{month ? `${month} € / mois` : ""}
          </span>
        )}
      </span>
    </div>
  );
}

export function RoomDetail({
  room,
  photos,
  backHref,
  backLabel,
}: {
  room: Room;
  photos: Photo[];
  backHref: string;
  backLabel: string;
}) {
  // Dédoublonne (au cas où la même photo aurait été ajoutée deux fois) et n'affiche que ce qui existe.
  const gallery = photos.filter((p, i, arr) => arr.findIndex((x) => x.url === p.url) === i);
  const isDorm = room.kind === "dortoir";

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const crumbs = isDorm
    ? [{ name: "Accueil", url: `${siteUrl}/` }, { name: "Le dortoir", url: `${siteUrl}/dortoir` }]
    : [
        { name: "Accueil", url: `${siteUrl}/` },
        { name: "Les chambres", url: `${siteUrl}/chambres` },
        { name: room.name, url: `${siteUrl}/chambres/${room.slug}` },
      ];
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
  };

  return (
    <>
      <JsonLd data={breadcrumbLd} />
      <section className="pt-24 md:pt-28">
        <div className="u-container">
          <Link href={backHref} className="inline-flex items-center gap-1.5 text-sm font-medium text-vanille hover:text-flamboyant">
            <ArrowLeft size={16} /> {backLabel}
          </Link>

          {gallery.length === 0 ? (
            <div className="mt-5 flex aspect-[16/9] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-sab via-line to-sab">
              <span className="font-display text-lg text-vanille/60">{room.name}</span>
            </div>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.slice(0, 5).map((p, i) => (
                <div
                  key={p.id}
                  className={cn(
                    "relative aspect-[4/3] overflow-hidden rounded-2xl",
                    i === 0 && "sm:col-span-2 sm:row-span-2 sm:aspect-[16/11]"
                  )}
                >
                  <SmartImage
                    src={p.url}
                    alt={p.alt || `${room.name}, ${room.subtitle}`}
                    fill
                    priority={i === 0}
                    sizes={i === 0 ? "(max-width:640px) 100vw, 66vw" : "(max-width:640px) 100vw, 33vw"}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section pt-10">
        <div className="u-container grid gap-10 lg:grid-cols-[1.45fr_0.55fr] lg:gap-14">
          <div>
            <p className="eyebrow mb-2">{room.view || (isDorm ? "Dortoir mixte" : "Chambre")}</p>
            <h1 className="font-display text-4xl leading-tight md:text-5xl">{room.name}</h1>
            <p className="mt-2 text-lg text-vanille">{room.subtitle}</p>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-vanille">
              {room.bedInfo && <span className="inline-flex items-center gap-2"><BedDouble size={17} className="text-lagon" /> {room.bedInfo}</span>}
              {room.view && <span className="inline-flex items-center gap-2"><Eye size={17} className="text-lagon" /> {room.view}</span>}
              <span className="inline-flex items-center gap-2"><Users size={17} className="text-lagon" /> {isDorm ? `${room.capacity} lits` : `jusqu'à ${room.maxGuests} pers.`}</span>
            </div>

            <div className="mt-8 max-w-prose space-y-4 text-lg leading-relaxed text-basalte/85">
              {room.description.split("\n").filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
            </div>

            {room.amenities?.length > 0 && (
              <div className="mt-10">
                <h2 className="font-display text-xl">Ce qui est compris</h2>
                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {room.amenities.map((a) => (
                    <li key={a} className="flex items-center gap-2.5 text-basalte/85">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-canne/15 text-canne"><Check size={14} /></span>
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="card p-6">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-3xl text-flamboyant">{room.priceNight1p} €</span>
                <span className="text-vanille">/ nuit{isDorm ? " · par pers." : ""}</span>
              </div>

              <div className="mt-4">
                <PriceRow label={isDorm ? "Par personne" : "1 personne"} night={room.priceNight1p} week={room.priceWeek1p} month={room.priceMonth1p} />
                {!isDorm && room.priceNight2p != null && (
                  <PriceRow label="2 personnes" night={room.priceNight2p} week={room.priceWeek2p} month={room.priceMonth2p} />
                )}
              </div>

              <Link href={`/reservation?room=${room.slug}`} className="btn btn-primary btn-lg btn-block mt-5">
                <CalendarCheck size={18} /> Réserver
              </Link>
              <p className="mt-3 text-center text-xs text-vanille">
                Demande sans engagement · règlement sur place
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
