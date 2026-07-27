import { config } from "dotenv";
config({ path: ".env.local" });

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import { rooms, settings, siteContent, faq, reviews } from "../lib/db/schema";

// Lancer avec --force pour mettre à jour un contenu déjà présent.
const force = process.argv.includes("--force");

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL manquant dans .env.local");
  process.exit(1);
}
const sql = postgres(url, { max: 1, ssl: "require" });
const db = drizzle(sql, { schema: { rooms, settings, siteContent, faq, reviews } });

// ---------------------------------------------------------------------------
// CHAMBRES + DORTOIR (noms réels, tarifs réels du site actuel).
// La clé stable est sortOrder : on met à jour sans casser les liens photos.
// ---------------------------------------------------------------------------
const ROOMS = [
  {
    slug: "chambre-balcon",
    name: "Chambre double avec balcon",
    subtitle: "Vue sur l'océan",
    kind: "chambre",
    bookingUnit: "room",
    capacity: 1,
    maxGuests: 2,
    shortDesc: "Un lit double et un balcon privatif ouvert sur l'océan Indien.",
    description:
      "Notre chambre avec balcon privatif et vue sur l'océan Indien. Un lit double, beaucoup de lumière, et selon la saison le lever ou le coucher du soleil depuis le balcon. Idéale pour se reposer après une journée à explorer l'ouest de La Réunion.",
    bedInfo: "1 lit double, balcon privatif",
    view: "Vue océan",
    priceNight1p: 32,
    priceNight2p: 42,
    priceWeek1p: 185,
    priceWeek2p: 245,
    priceMonth1p: 500,
    priceMonth2p: 600,
    amenities: ["Balcon privatif", "Vue océan", "Lit double", "Wi-Fi gratuit", "Accès cuisine commune"],
    sortOrder: 1,
  },
  {
    slug: "chambre-double",
    name: "Chambre double",
    subtitle: "Vue mer",
    kind: "chambre",
    bookingUnit: "room",
    capacity: 1,
    maxGuests: 2,
    shortDesc: "Une chambre confortable et abordable, lit double et fenêtre vue mer.",
    description:
      "Une chambre confortable et abordable, avec un lit double et une fenêtre vue mer. Parfaite pour se poser entre deux sorties sur l'île.",
    bedInfo: "1 lit double",
    view: "Vue mer",
    priceNight1p: 28,
    priceNight2p: 37,
    priceWeek1p: 165,
    priceWeek2p: 230,
    priceMonth1p: 475,
    priceMonth2p: 590,
    amenities: ["Vue mer", "Lit double", "Wi-Fi gratuit", "Accès cuisine commune"],
    sortOrder: 2,
  },
  {
    slug: "chambre-lits-jumeaux",
    name: "Chambre lits jumeaux",
    subtitle: "Vue mer",
    kind: "chambre",
    bookingUnit: "room",
    capacity: 1,
    maxGuests: 2,
    shortDesc: "Deux lits simples et une fenêtre vue mer, parfait pour deux amis.",
    description:
      "Deux lits simples et une fenêtre vue mer. Idéale pour deux amis qui voyagent ensemble ou pour profiter d'un peu plus d'espace.",
    bedInfo: "2 lits simples",
    view: "Vue mer",
    priceNight1p: 28,
    priceNight2p: 38,
    priceWeek1p: 165,
    priceWeek2p: 235,
    priceMonth1p: 475,
    priceMonth2p: 590,
    amenities: ["Vue mer", "2 lits simples", "Wi-Fi gratuit", "Accès cuisine commune"],
    sortOrder: 3,
  },
  {
    slug: "chambre-simple",
    name: "Chambre simple",
    subtitle: "Vue mer",
    kind: "chambre",
    bookingUnit: "room",
    capacity: 1,
    maxGuests: 1,
    shortDesc: "La chambre solo, économique et lumineuse, avec vue sur la mer.",
    description:
      "Une chambre simple et économique, avec un lit et une fenêtre vue mer. Le reste de la case se partage : cuisine, salon, terrasse et jardin.",
    bedInfo: "1 lit simple",
    view: "Vue mer",
    priceNight1p: 26,
    priceNight2p: null,
    priceWeek1p: 155,
    priceWeek2p: null,
    priceMonth1p: 465,
    priceMonth2p: null,
    amenities: ["Vue mer", "Lit simple", "Wi-Fi gratuit", "Accès cuisine commune"],
    sortOrder: 4,
  },
  {
    slug: "dortoir",
    name: "Dortoir mixte",
    subtitle: "L'esprit backpacker, petit budget",
    kind: "dortoir",
    bookingUnit: "bed",
    capacity: 6,
    maxGuests: 6,
    shortDesc: "Le spot idéal pour se loger tout petit budget et rencontrer d'autres voyageurs.",
    description:
      "Le dortoir mixte, c'est l'esprit backpacker : plusieurs lits, un excellent moyen de rencontrer d'autres voyageurs et de partager ses expériences. Spacieux et confortable, avec un accès facile à toutes les parties communes.",
    bedInfo: "Lit en dortoir mixte",
    view: "",
    priceNight1p: 19,
    priceNight2p: null,
    priceWeek1p: 115,
    priceWeek2p: null,
    priceMonth1p: 380,
    priceMonth2p: null,
    amenities: ["Ambiance conviviale", "Wi-Fi gratuit", "Accès cuisine commune", "Petit budget"],
    sortOrder: 5,
  },
];

const SETTINGS: Record<string, string> = {
  notification_email: process.env.DEFAULT_NOTIFICATION_EMAIL || "souslesetoiles974@gmail.com",
  contact_email_public: "elizoziles@gmail.com",
  phone_fixe: "02 62 19 48 33",
  phone_mobile: "06 93 00 69 02",
  whatsapp: "0693006902",
  address_street: "7 Chemin de Mazeau",
  address_postal: "97424",
  address_city: "Piton Saint-Leu",
  address_region: "La Réunion",
  address_country: "RE",
  geo_lat: "-21.2286",
  geo_lng: "55.3106",
  checkin_time: "15:00",
  checkout_time: "11:00",
  facebook_url: "https://www.facebook.com/ElizoZiles/",
  instagram_url: "https://www.instagram.com/elizoziles/",
  google_rating: "4.8",
  google_count: "33",
  tripadvisor_rating: "4.5",
  tripadvisor_count: "97",
  google_url: "",
  tripadvisor_url: "",
  tourist_tax: "Taxe de séjour obligatoire : 5 % par séjour et par personne, à régler sur place.",
  deposit_rule: "Pour les séjours de plus de 10 jours, un acompte de 30 % du montant total du séjour est demandé.",
  legal_owner: "Elise Rollet",
  legal_company: "Elizoziles",
  legal_siret: "75217935800011",
};

const CONTENT: { key: string; value: string; label: string; groupName: string; sortOrder: number; type?: string }[] = [
  { key: "home.hero.creole", value: "Bienvéni dann nout kaz", label: "Petit mot créole (au-dessus du titre)", groupName: "Accueil", sortOrder: 1 },
  { key: "home.hero.title", value: "L'auberge de jeunesse en case créole, dans les hauteurs de Saint-Leu", label: "Grand titre d'accueil", groupName: "Accueil", sortOrder: 2 },
  { key: "home.hero.subtitle", value: "Vue sur l'océan Indien, ambiance conviviale et esprit backpacker, dans l'ouest de La Réunion. Chambres et dortoir dès 19 € la nuit, accueil 7 jours sur 7.", label: "Sous-titre d'accueil", groupName: "Accueil", sortOrder: 3, type: "richtext" },
  { key: "home.intro.title", value: "Une vraie case créole, un esprit backpacker", label: "Titre de la section présentation", groupName: "Accueil", sortOrder: 4 },
  { key: "home.intro.text", value: "Éliz'O Z'Îles vous accueille dans les hauteurs de Piton Saint-Leu, juste à côté d'un arrêt de bus, avec un supermarché et un primeur à deux pas et le lagon de Saint-Leu à une dizaine de minutes. Ici, on cultive la convivialité, le partage et le respect. Une grande cuisine et un salon communs, un coin barbecue, un jardin et une terrasse avec vue sur l'océan Indien, le Wi-Fi gratuit et une machine à laver.", label: "Texte de présentation", groupName: "Accueil", sortOrder: 5, type: "richtext" },

  { key: "home.elise.title", value: "L'accueil d'Elise", label: "Titre section Elise", groupName: "L'accueil d'Elise", sortOrder: 1 },
  { key: "home.elise.text", value: "L'auberge, c'est avant tout Elise : généreuse et pleine de caractère, elle connaît l'île comme sa poche et partage volontiers ses bons plans, des randonnées aux spots de bivouac. Soirées jeux, projections, repas partagés, sorties pour découvrir l'île ensemble : ici, on se sent vite comme à la maison.", label: "Texte section Elise", groupName: "L'accueil d'Elise", sortOrder: 2, type: "richtext" },

  { key: "home.house.title", value: "La maison", label: "Titre section « la maison »", groupName: "La maison", sortOrder: 1 },
  { key: "home.house.text", value: "Quatre chambres et un dortoir, tous avec vue mer. Une cuisine commune tout équipée, un salon pour se poser, une terrasse et un jardin avec vue sur l'océan (et ses fruits de la passion), un coin barbecue et le prêt de matériel de camping (caution demandée). Wi-Fi gratuit et machine à laver.", label: "Texte section « la maison »", groupName: "La maison", sortOrder: 2, type: "richtext" },

  { key: "home.life.title", value: "La vie à l'auberge", label: "Titre section « la vie ici »", groupName: "La vie ici", sortOrder: 1 },
  { key: "home.life.text", value: "Ce qui fait l'auberge, c'est l'ambiance : on partage la cuisine, les repas sur la terrasse, les soirées jeux et projections, parfois une sortie bivouac pour découvrir l'île ensemble. Un lieu simple et chaleureux où l'on rencontre des voyageurs du monde entier.", label: "Texte section « la vie ici »", groupName: "La vie ici", sortOrder: 2, type: "richtext" },

  { key: "home.around.title", value: "Idéalement située", label: "Titre section emplacement", groupName: "Emplacement", sortOrder: 1 },
  { key: "home.around.text", value: "Dans les hauteurs de Saint-Leu, l'auberge est juste à côté d'un arrêt de bus, avec un supermarché et un primeur à quelques pas. Le lagon de Saint-Leu, pour la baignade et le snorkeling, est à une dizaine de minutes. Et Elise connaît l'île comme sa poche pour vous orienter.", label: "Texte section emplacement", groupName: "Emplacement", sortOrder: 2, type: "richtext" },

  { key: "reservation.intro.title", value: "Vérifiez les disponibilités", label: "Titre page réservation", groupName: "Réservation", sortOrder: 1 },
  { key: "reservation.intro.text", value: "Choisissez votre hébergement et vos dates pour voir en temps réel si c'est disponible. Votre demande n'est pas un paiement en ligne : Elise vous recontacte personnellement par e-mail pour confirmer. Le règlement se fait sur place.", label: "Texte page réservation", groupName: "Réservation", sortOrder: 2, type: "richtext" },

  { key: "contact.intro.title", value: "Une question ? Écrivez à Elise", label: "Titre page contact", groupName: "Contact", sortOrder: 1 },
  { key: "contact.intro.text", value: "Pour toute question sur l'auberge, votre séjour ou la région, écrivez-nous : on vous répond vite et avec plaisir.", label: "Texte page contact", groupName: "Contact", sortOrder: 2, type: "richtext" },

  { key: "footer.tagline", value: "Auberge de jeunesse en case créole, vue océan, dans les hauteurs de Piton Saint-Leu, La Réunion.", label: "Phrase du pied de page", groupName: "Pied de page", sortOrder: 1 },
  { key: "footer.creole", value: "Nou artrouv !", label: "Petit mot créole d'au revoir", groupName: "Pied de page", sortOrder: 2 },
];

const FAQ = [
  { question: "Comment réserver une chambre ou un lit ?", answer: "Directement sur le site : choisissez votre hébergement et vos dates, vérifiez la disponibilité et envoyez votre demande. Elise vous confirme ensuite personnellement par e-mail. Vous pouvez aussi réserver par téléphone ou WhatsApp au 06 93 00 69 02.", sortOrder: 1 },
  { question: "Y a-t-il un paiement en ligne ?", answer: "Non. Le site sert uniquement à faire une demande de réservation. Le règlement se fait sur place, à votre arrivée. Aucune carte bancaire n'est demandée en ligne.", sortOrder: 2 },
  { question: "Où se trouve l'auberge et comment y accéder ?", answer: "L'auberge se situe au 7 Chemin de Mazeau, dans les hauteurs de Piton Saint-Leu, juste à côté d'un arrêt de bus et à deux pas des commerces. Le lagon de Saint-Leu est à une dizaine de minutes.", sortOrder: 3 },
  { question: "Quels types d'hébergement proposez-vous ?", answer: "Quatre chambres (une avec balcon, une double, une avec lits jumeaux et une simple), toutes avec vue mer, ainsi qu'un dortoir mixte pour les petits budgets.", sortOrder: 4 },
  { question: "Quels services sont inclus ?", answer: "Accueil 7 jours sur 7, Wi-Fi gratuit, cuisine commune équipée, salon, jeux de société, terrasse et jardin avec vue océan, coin barbecue, machine à laver, et le prêt de matériel de camping (une caution est demandée).", sortOrder: 5 },
  { question: "Les tarifs baissent-ils pour les longs séjours ?", answer: "Oui, les prix sont dégressifs selon la durée du séjour (tarifs à la semaine et au mois). Une taxe de séjour de 5 % par personne s'applique. Pour les séjours de plus de 10 jours, un acompte de 30 % est demandé.", sortOrder: 6 },
];

// Avis réels (Google / Tripadvisor), sélection récente. Textes fidèles (extraits).
const REVIEWS = [
  { author: "Emilie Jaffuel", source: "google", rating: 5, relativeDate: "il y a 3 semaines", stayType: "Séjour d'un mois", text: "J'ai passé 1 mois à l'auberge. J'y ai trouvé un accueil chaleureux, des colocataires très sympas, une ambiance humaine et conviviale. L'auberge ne serait rien sans son aubergiste, Elise. Elle propose même des sorties bivouac pour créer du lien et découvrir l'île. Je recommande !", sortOrder: 1 },
  { author: "Eva Brigoulet", source: "google", rating: 5, relativeDate: "il y a 4 mois", stayType: "Séjour d'un mois", text: "J'ai passé 1 mois en septembre chez Elise dans cette super auberge ! Très familial. Elise est vraiment adorable, elle se donne beaucoup pour son auberge et ça se ressent vraiment. Un super endroit chaleureux que je recommande à 100 % !", sortOrder: 2 },
  { author: "Audrey Verdier", source: "google", rating: 5, relativeDate: "il y a 5 mois", stayType: "", text: "Bien plus qu'une auberge. Chez Éliz'O Z'Îles on cultive une atmosphère conviviale, une ambiance kaz créole. Elise connaît l'île comme sa poche et sera toujours de très bon conseil pour les randos, les spots de bivouac et les activités locales. Allez-y les yeux fermés !", sortOrder: 3 },
  { author: "Charlotte Pasquier", source: "google", rating: 5, relativeDate: "il y a 2 mois", stayType: "", text: "Super accueil chez Élise ! On y est bien, c'est convivial et super bien placé. C'est dur de repartir ! Je recommande les yeux fermés.", sortOrder: 4 },
  { author: "Kyllian Boit", source: "google", rating: 5, relativeDate: "il y a 9 mois", stayType: "", text: "L'auberge est extrêmement bien située, mais surtout que dire de l'incroyable accueil d'Elise qui m'a directement mis à l'aise ! Je recommande à 100 % ce magnifique lieu de vie.", sortOrder: 5 },
  { author: "Chanet Victor", source: "google", rating: 5, relativeDate: "il y a 1 an", stayType: "", text: "Une des seules vraies auberges de jeunesse sur l'île, et probablement la seule à proposer des prix à l'ambiance backpack ! Rustique mais efficace et bien placée : arrêt de bus, supermarché, maraîcher et laverie très facilement accessibles.", sortOrder: 6 },
  { author: "Mamsellelilou", source: "tripadvisor", rating: 5, relativeDate: "il y a 2 mois", stayType: "", text: "J'ai établi mon camp de base pour 3 semaines chez Élise et mon voyage n'aurait pas été aussi chouette sans ce lieu et ses habitants.", sortOrder: 7 },
  { author: "ranaivojaonas", source: "tripadvisor", rating: 5, relativeDate: "il y a 7 mois", stayType: "", text: "Si vous cherchez une ambiance familiale, des bons conseils et un accueil chaleureux, vous êtes au bon endroit chez Elise. Ambiance case créole, les repas sont souvent des moments de bonne rigolade.", sortOrder: 8 },
  { author: "Léonie Lerouge", source: "google", rating: 5, relativeDate: "il y a 2 ans", stayType: "", text: "J'ai été magnifiquement accueillie chez Élise. On se sent très vite comme à la maison et elle est toujours de très bon conseil. Situé dans les hauteurs de Saint-Leu, juste à côté d'un arrêt de bus.", sortOrder: 9 },
];

async function main() {
  console.log(`Seed de la base${force ? " (mode --force)" : ""}…`);

  // CHAMBRES : insertion si vide, sinon mise à jour par sortOrder (--force).
  const existingRooms = await db.select({ id: rooms.id, sortOrder: rooms.sortOrder }).from(rooms);
  if (existingRooms.length === 0) {
    await db.insert(rooms).values(ROOMS as any);
    console.log(`  ✓ ${ROOMS.length} hébergements insérés`);
  } else if (force) {
    const bySort = new Map(existingRooms.map((e) => [e.sortOrder, e.id]));
    for (const r of ROOMS) {
      const id = bySort.get(r.sortOrder);
      if (id) await db.update(rooms).set(r as any).where(eq(rooms.id, id));
      else await db.insert(rooms).values(r as any);
    }
    console.log(`  ✓ ${ROOMS.length} hébergements mis à jour`);
  } else {
    console.log("  • hébergements déjà présents (ignorés)");
  }

  // RÉGLAGES : on insère seulement les clés manquantes (jamais d'écrasement).
  await db
    .insert(settings)
    .values(Object.entries(SETTINGS).map(([key, value]) => ({ key, value })))
    .onConflictDoNothing();
  console.log("  ✓ réglages (clés manquantes ajoutées)");

  // CONTENU / FAQ / AVIS : remplacement complet si --force, sinon insertion si vide.
  await replaceTable(siteContent, CONTENT.map((c) => ({ ...c, type: c.type || "text" })), "contenus");
  await replaceTable(faq, FAQ, "questions FAQ");
  await replaceTable(reviews, REVIEWS, "avis");

  await sql.end();
  console.log("✅ Seed terminé.");
}

async function replaceTable(table: any, rows: any[], label: string) {
  const existing = await db.select().from(table).limit(1);
  if (existing.length === 0) {
    await db.insert(table).values(rows);
    console.log(`  ✓ ${rows.length} ${label} insérés`);
  } else if (force) {
    await db.delete(table);
    await db.insert(table).values(rows);
    console.log(`  ✓ ${rows.length} ${label} remplacés`);
  } else {
    console.log(`  • ${label} déjà présents (ignorés)`);
  }
}

main().catch((e) => {
  console.error("ERREUR seed:", e);
  process.exit(1);
});
