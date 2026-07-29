import Link from "next/link";
import type { Metadata } from "next";
import {
  Clock, Wifi, Utensils, Dices, Waves, Flame, Shirt, Tent,
  Bus, Compass, ShoppingBag, ArrowRight, Star,
} from "lucide-react";
import {
  getActiveRooms, getContent, getSettings, getActiveFaq, getAllPhotos, getActiveReviews,
} from "@/lib/data";
import { BookingBar } from "@/components/BookingBar";
import { RoomCard } from "@/components/RoomCard";
import { SectionHeading } from "@/components/SectionHeading";
import { FaqAccordion } from "@/components/FaqAccordion";
import { Reveal } from "@/components/Reveal";
import { Lambrequin } from "@/components/Lambrequin";
import { SmartImage } from "@/components/SmartImage";
import { JsonLd } from "@/components/JsonLd";
import { Reviews } from "@/components/Reviews";
import { heroOverlayGradients } from "@/lib/hero-overlay";

export const metadata: Metadata = {
  description:
    "Éliz'O Z'Îles : auberge de jeunesse en case créole vue mer, dans les hauteurs de Piton Saint-Leu. Chambres et dortoir dès 19 €/nuit, accueil 7j/7.",
  alternates: { canonical: "/" },
};

const SERVICES = [
  { icon: Clock, label: "Accueil 7j/7", desc: "Toute l'année" },
  { icon: Wifi, label: "Wi-Fi gratuit", desc: "Dans toute la case" },
  { icon: Utensils, label: "Cuisine commune", desc: "Tout équipée" },
  { icon: Dices, label: "Salon & jeux", desc: "Pour les soirées" },
  { icon: Waves, label: "Terrasse vue océan", desc: "Jardin & hamac" },
  { icon: Flame, label: "Coin barbecue", desc: "À partager" },
  { icon: Shirt, label: "Machine à laver", desc: "Pratique en voyage" },
  { icon: Tent, label: "Prêt de matériel", desc: "Camping (caution)" },
];

const AROUND = [
  { icon: Bus, title: "Arrêt de bus à côté", desc: "Un arrêt à quelques mètres pour se déplacer facilement." },
  { icon: ShoppingBag, title: "Commerces à deux pas", desc: "Supermarché, primeur et snack tout près de l'auberge." },
  { icon: Waves, title: "Le lagon de Saint-Leu", desc: "Baignade et snorkeling à une dizaine de minutes." },
  { icon: Compass, title: "Les bons plans d'Elise", desc: "Randonnées, spots de bivouac, activités : Elise connaît l'île." },
];

export default async function HomePage() {
  const [rooms, c, s, faqItems, photos, reviewItems] = await Promise.all([
    getActiveRooms(),
    getContent(),
    getSettings(),
    getActiveFaq(),
    getAllPhotos(),
    getActiveReviews(),
  ]);

  const heroPhoto = photos.find((p) => p.category === "hero");
  const heroPhotoMobile = photos.find((p) => p.category === "hero_mobile");
  const housePhotos = photos.filter((p) => p.category === "gallery").slice(0, 5);
  const lifePhoto = photos.find((p) => p.category === "life");
  const introPhoto = photos.find((p) => p.category === "intro");
  const roomPhoto = (roomId: number) => photos.find((p) => p.roomId === roomId) || null;
  const roomOptions = rooms.map((r) => ({ slug: r.slug, name: r.name, subtitle: r.subtitle }));
  const heroOverlay = heroOverlayGradients(s.hero_overlay, s.hero_overlay_color);

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const prices = rooms.map((r) => r.priceNight1p).filter((p) => p > 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["LodgingBusiness", "Hostel"],
    name: "Éliz'O Z'Îles",
    description:
      "Auberge de jeunesse dans une case créole face à l'océan à Piton Saint-Leu, ouest de La Réunion. Chambres et dortoir mixte vue mer, accueil 7j/7.",
    url: siteUrl,
    telephone: s.phone_mobile || undefined,
    email: s.contact_email_public || undefined,
    image: heroPhoto?.url ? [heroPhoto.url] : undefined,
    priceRange: prices.length ? `${Math.min(...prices)} à ${Math.max(...prices)} €` : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: s.address_street,
      postalCode: s.address_postal,
      addressLocality: s.address_city,
      addressRegion: s.address_region,
      addressCountry: "RE",
    },
    geo:
      s.geo_lat && s.geo_lng
        ? { "@type": "GeoCoordinates", latitude: s.geo_lat, longitude: s.geo_lng }
        : undefined,
    checkinTime: s.checkin_time || undefined,
    checkoutTime: s.checkout_time || undefined,
    amenityFeature: [
      "Wi-Fi gratuit", "Cuisine commune", "Terrasse vue océan", "Jardin",
      "Salon commun", "Machine à laver", "Accueil 7j/7",
    ].map((n) => ({ "@type": "LocationFeatureSpecification", name: n, value: true })),
    sameAs: [s.facebook_url, s.instagram_url].filter(Boolean),
    aggregateRating:
      s.google_rating && s.google_count
        ? {
            "@type": "AggregateRating",
            ratingValue: s.google_rating,
            reviewCount: s.google_count,
            bestRating: "5",
          }
        : undefined,
  };

  const faqLd = faqItems.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqItems.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      }
    : null;

  return (
    <>
      <JsonLd data={jsonLd} />
      {faqLd && <JsonLd data={faqLd} />}
      {/* ===================== HERO ===================== */}
      <section className="relative flex min-h-[82svh] items-center overflow-hidden">
        {heroPhoto || heroPhotoMobile ? (
          <>
            {/* Mobile : version dédiée si elle existe, sinon la photo principale */}
            <SmartImage
              src={(heroPhotoMobile || heroPhoto)?.url}
              alt={(heroPhotoMobile || heroPhoto)?.alt || "La terrasse de l'auberge Éliz'O Z'Îles avec vue sur l'océan Indien"}
              fill
              priority
              sizes="100vw"
              className="animate-ken-burns md:hidden"
            />
            {/* Ordinateur : photo principale (repli sur la version mobile si besoin) */}
            <SmartImage
              src={(heroPhoto || heroPhotoMobile)?.url}
              alt={(heroPhoto || heroPhotoMobile)?.alt || "La terrasse de l'auberge Éliz'O Z'Îles avec vue sur l'océan Indien"}
              fill
              priority
              sizes="100vw"
              className="animate-ken-burns hidden md:block"
            />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#173a34] via-[#1c5049] to-[#0e6b63]" />
        )}
        {/* Assombrissement (réglable depuis le back-office : intensité + couleur). */}
        <div className="absolute inset-0" style={{ background: heroOverlay.vertical }} />
        <div className="absolute inset-0" style={{ background: heroOverlay.horizontal }} />

        <div className="relative z-10 u-container py-24">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4 text-frangipani">{c["home.hero.creole"] || "Bienvéni dann nout kaz"}</p>
            <h1 className="font-display text-4xl font-semibold leading-[1.04] text-white drop-shadow-sm md:text-6xl">
              {c["home.hero.title"] || "L'auberge de jeunesse en case créole, dans les hauteurs de Saint-Leu"}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/90 md:text-xl">
              {c["home.hero.subtitle"] ||
                "Vue sur l'océan Indien, ambiance conviviale et esprit backpacker, dans l'ouest de La Réunion."}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/reservation" className="btn btn-primary btn-lg">Réserver un séjour</Link>
              <Link href="#chambres" className="btn btn-lg bg-white/15 text-white backdrop-blur hover:bg-white/25">
                Découvrir la kaz
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Barre de réservation : à cheval entre le hero et la suite */}
      <div className="relative z-20 -mt-14 md:-mt-16">
        <div className="u-container">
          <Reveal className="mx-auto max-w-4xl">
            <BookingBar rooms={roomOptions} />
          </Reveal>
        </div>
      </div>

      {/* ===================== LE MOT D'ELISE ===================== */}
      <section className="section">
        <div className="u-container grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <Reveal className="order-2 md:order-1">
            <p className="eyebrow mb-3">{c["home.elise.title"] || "Le mot d'Elise"}</p>
            <h2 className="font-display text-3xl leading-tight md:text-[2.5rem]">
              {c["home.intro.title"] || "Une case créole, un vrai esprit backpacker"}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-vanille">
              {c["home.elise.text"]}
            </p>
            <p className="mt-4 leading-relaxed text-basalte/80">{c["home.intro.text"]}</p>
            <div className="mt-6 flex items-center gap-3 text-sm text-vanille">
              <span className="inline-flex items-center gap-1 text-frangipani">
                {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={16} fill="currentColor" />)}
              </span>
              <span>Un accueil salué par les voyageurs du monde entier</span>
            </div>
          </Reveal>
          <Reveal delay={120} className="order-1 md:order-2">
            <div className="relative mx-auto max-w-sm overflow-hidden rounded-[1.75rem] border-8 border-white bg-sab shadow-warm">
              <SmartImage
                src={introPhoto?.url}
                alt={introPhoto?.alt || "Auberge de jeunesse recommandée par le guide du Routard 2023"}
                width={342}
                height={550}
                sizes="(max-width:768px) 90vw, 30vw"
                className="aspect-[7/10] w-full object-contain p-4"
                label="Recommandé par Le Routard"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===================== LA MAISON (mosaïque) ===================== */}
      <section className="bg-sab section">
        <div className="u-container">
          <Reveal>
            <SectionHeading
              eyebrow="Les lieux"
              title={c["home.house.title"] || "La maison"}
              intro={c["home.house.text"]}
            />
          </Reveal>
          <Reveal delay={100}>
            <div className="mt-10 grid gap-3 sm:grid-cols-4 sm:grid-rows-2 sm:h-[26rem]">
              <div className="relative overflow-hidden rounded-2xl sm:col-span-2 sm:row-span-2">
                <SmartImage src={housePhotos[0]?.url} alt={housePhotos[0]?.alt || "La terrasse vue océan"} fill sizes="50vw" className="h-full" label="La terrasse" />
              </div>
              <div className="relative overflow-hidden rounded-2xl">
                <SmartImage src={housePhotos[1]?.url} alt={housePhotos[1]?.alt || "Le jardin de l'auberge"} fill sizes="25vw" className="h-full" label="Le jardin" />
              </div>
              <div className="relative overflow-hidden rounded-2xl">
                <SmartImage src={housePhotos[2]?.url} alt={housePhotos[2]?.alt || "La cuisine commune"} fill sizes="25vw" className="h-full" label="La cuisine" />
              </div>
              <div className="relative overflow-hidden rounded-2xl sm:col-span-2">
                <SmartImage src={housePhotos[3]?.url} alt={housePhotos[3]?.alt || "Le salon commun"} fill sizes="50vw" className="h-full" label="Le salon" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===================== CHAMBRES & DORTOIR ===================== */}
      <section id="chambres" className="section scroll-mt-20">
        <div className="u-container">
          <Reveal>
            <SectionHeading
              eyebrow="Où dormir"
              title="Nos chambres & le dortoir"
              intro="Quatre chambres vue mer et un dortoir mixte, tous baignés de lumière. À vous de choisir selon votre voyage et votre budget."
            />
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room, i) => (
              <Reveal key={room.id} delay={i * 70}>
                <RoomCard room={room} photo={roomPhoto(room.id)} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== LA VIE ICI (bande verte) ===================== */}
      <section className="relative overflow-hidden bg-[#48632e] text-white">
        <div className="u-container section">
          <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
            <Reveal className="relative order-2 overflow-hidden rounded-[1.75rem] md:order-1">
              <SmartImage
                src={lifePhoto?.url}
                alt={lifePhoto?.alt || "Un repas partagé sur la terrasse de l'auberge"}
                width={720}
                height={560}
                sizes="(max-width:768px) 100vw, 45vw"
                className="aspect-[4/3] w-full object-cover"
                label="La vie à l'auberge"
              />
            </Reveal>
            <Reveal delay={120} className="order-1 md:order-2">
              <SectionHeading
                light
                eyebrow="L'ambiance"
                title={c["home.life.title"] || "La vie à l'auberge"}
                intro={c["home.life.text"]}
              />
              <div className="mt-6 flex flex-wrap gap-2">
                {["Partage", "Convivialité", "Rencontres", "Respect", "Échange"].map((t) => (
                  <span key={t} className="rounded-full bg-white/15 px-3.5 py-1.5 text-sm">{t}</span>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===================== AUTOUR ===================== */}
      <section className="section">
        <div className="u-container">
          <Reveal>
            <SectionHeading
              eyebrow="Emplacement"
              title={c["home.around.title"] || "Idéalement située"}
              intro={c["home.around.text"]}
            />
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AROUND.map((a, i) => (
              <Reveal key={a.title} delay={i * 60}>
                <div className="card h-full p-6">
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-lagon/10 text-lagon">
                    <a.icon size={22} />
                  </div>
                  <h3 className="font-display text-lg">{a.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-vanille">{a.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== INFOS PRATIQUES ===================== */}
      <section className="bg-sab section">
        <div className="u-container">
          <Reveal>
            <SectionHeading center eyebrow="Le nécessaire" title="Tout ce qu'il faut pour un séjour tranquille" />
          </Reveal>
          <div className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4">
            {SERVICES.map((sv, i) => (
              <Reveal key={sv.label} delay={i * 50}>
                <div className="flex h-full flex-col items-center rounded-2xl border border-line bg-kaz px-4 py-6 text-center">
                  <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-flamboyant/10 text-flamboyant">
                    <sv.icon size={22} />
                  </div>
                  <div className="font-semibold text-basalte">{sv.label}</div>
                  <div className="mt-0.5 text-xs text-vanille">{sv.desc}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== AVIS ===================== */}
      <Reviews
        reviews={reviewItems}
        google={{ rating: s.google_rating, count: s.google_count, url: s.google_url }}
        tripadvisor={{ rating: s.tripadvisor_rating, count: s.tripadvisor_count, url: s.tripadvisor_url }}
      />

      {/* ===================== FAQ ===================== */}
      {faqItems.length > 0 && (
        <section className="section">
          <div className="u-container grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
            <Reveal>
              <SectionHeading eyebrow="Questions fréquentes" title="Vos questions, nos réponses" />
              <p className="mt-4 text-vanille">
                Une autre question ? <Link href="/contact" className="link-gold">Écrivez-nous</Link>, on répond vite.
              </p>
            </Reveal>
            <Reveal delay={100}>
              <FaqAccordion items={faqItems.map((f) => ({ id: f.id, question: f.question, answer: f.answer }))} />
            </Reveal>
          </div>
        </section>
      )}

      {/* ===================== CTA FINAL ===================== */}
      <section className="relative overflow-hidden bg-flamboyant text-white">
        <Lambrequin color="var(--kaz)" flip height={16} className="absolute inset-x-0 top-0" />
        <div className="u-container py-20 text-center md:py-24">
          <Reveal>
            <p className="eyebrow mb-3 justify-center text-white/80">On vous attend</p>
            <h2 className="mx-auto max-w-2xl font-display text-3xl leading-tight text-white md:text-[2.75rem]">
              Venez séjourner dans une véritable case créole
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-white/85">
              Envoyez votre demande en 2 minutes. Elise vous confirme personnellement, le règlement se fait sur place.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/reservation" className="btn btn-lg bg-white text-flamboyant hover:bg-white/90">
                Vérifier les disponibilités <ArrowRight size={18} />
              </Link>
              {s.phone_mobile && (
                <a href={`tel:${s.phone_mobile.replace(/\s/g, "")}`} className="btn btn-lg bg-white/15 text-white hover:bg-white/25">
                  {s.phone_mobile}
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
