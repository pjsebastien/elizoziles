import { config } from "dotenv";
config({ path: ".env.local" });

import { v2 as cloudinary } from "cloudinary";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { rooms, photos } from "../lib/db/schema";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL manquant");
  process.exit(1);
}
if (!process.env.CLOUDINARY_API_KEY) {
  console.error("Clés Cloudinary manquantes dans .env.local");
  process.exit(1);
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const sql = postgres(url, { max: 1, ssl: "require" });
const db = drizzle(sql, { schema: { rooms, photos } });
const MEDIA = path.resolve("source-content/media");

type Item = { file: string; publicId: string; category: string; roomSlug?: string; alt: string };

// Curation : chaque photo est associée à une place précise, avec un alt SEO.
const ITEMS: Item[] = [
  // Hero
  { file: "2.jpg", publicId: "hero-ocean-varangue", category: "hero", alt: "Vue sur l'océan Indien depuis une fenêtre de la case créole de l'auberge de jeunesse Éliz'O Z'Îles à Piton Saint-Leu" },

  // Section esprit backpacker : plaque Le Routard
  { file: "auberge-de-jeunesse-la-reunion-routard-2023.jpg", publicId: "intro-routard", category: "intro", alt: "Auberge de jeunesse Éliz'O Z'Îles recommandée par le guide du Routard 2023" },

  // La maison (galerie)
  { file: "Design-sans-titre-14.jpg", publicId: "maison-cuisine", category: "gallery", alt: "La cuisine commune équipée de l'auberge de jeunesse Éliz'O Z'Îles à Saint-Leu" },
  { file: "Design-sans-titre-13.jpg", publicId: "maison-salon", category: "gallery", alt: "Le coin salon convivial de l'auberge à Piton Saint-Leu" },
  { file: "Design-sans-titre-12.jpg", publicId: "maison-detente", category: "gallery", alt: "Le coin détente de l'auberge de jeunesse à La Réunion" },
  { file: "Design-sans-titre-2023-07-13T095843.456.jpg", publicId: "maison-jeux", category: "gallery", alt: "Jeux de société à partager le soir à l'auberge Éliz'O Z'Îles" },

  // La vie ici
  { file: "Design-sans-titre-2023-07-13T134751.158.jpg", publicId: "vie-salon-jardin", category: "life", alt: "Le salon commun ouvert sur le jardin tropical de l'auberge de jeunesse à Saint-Leu" },

  // Ambiance / mot d'Elise
  { file: "Design-sans-titre-2023-09-06T104604.168.jpg", publicId: "ambiance-chambre-vue-mer", category: "elise", alt: "Chambre avec fenêtre vue sur la mer à l'auberge Éliz'O Z'Îles" },

  // Chambre Flamboyant (balcon)
  { file: "Design-sans-titre-2023-07-13T100920.854.jpg", publicId: "flamboyant-1", category: "room", roomSlug: "chambre-balcon", alt: "Chambre Flamboyant avec balcon privatif et vue sur l'océan à l'auberge Éliz'O Z'Îles" },
  { file: "Design-sans-titre-2023-07-13T100046.235.jpg", publicId: "flamboyant-2", category: "room", roomSlug: "chambre-balcon", alt: "Le lit double de la chambre Flamboyant, auberge de jeunesse à Piton Saint-Leu" },

  // Chambre Frangipanier (double vue mer)
  { file: "Design-sans-titre-2023-07-13T124042.242.jpg", publicId: "frangipanier-1", category: "room", roomSlug: "chambre-double", alt: "Chambre Frangipanier avec lit double et vue sur la mer" },
  { file: "Design-sans-titre-2023-07-13T121045.075.jpg", publicId: "frangipanier-2", category: "room", roomSlug: "chambre-double", alt: "Chambre double vue mer de l'auberge de jeunesse Éliz'O Z'Îles" },

  // Chambre Vanille (lits jumeaux)
  { file: "chambre-lits-jumeaux-hostel-la-reunion.jpg", publicId: "vanille-1", category: "room", roomSlug: "chambre-lits-jumeaux", alt: "Chambre Vanille avec deux lits simples et vue sur la mer, hostel à La Réunion" },
  { file: "Design-sans-titre-2023-07-13T100033.037.jpg", publicId: "vanille-2", category: "room", roomSlug: "chambre-lits-jumeaux", alt: "Les lits jumeaux de la chambre Vanille à l'auberge de jeunesse de Saint-Leu" },

  // Chambre Canne (lit simple)
  { file: "chambre-lit-simple.jpg", publicId: "canne-1", category: "room", roomSlug: "chambre-simple", alt: "Chambre Canne avec un lit simple et fenêtre vue mer, hébergement solo pas cher" },

  // Dortoir mixte
  { file: "Design-sans-titre-2023-07-13T125111.003.jpg", publicId: "dortoir-1", category: "room", roomSlug: "dortoir", alt: "Le dortoir mixte de l'auberge de jeunesse Éliz'O Z'Îles à Piton Saint-Leu" },
  { file: "Design-sans-titre-2023-07-13T125739.199.jpg", publicId: "dortoir-2", category: "room", roomSlug: "dortoir", alt: "Lits du dortoir mixte, hébergement petit budget à Saint-Leu, La Réunion" },
  { file: "Design-sans-titre-2023-07-13T100125.704.jpg", publicId: "dortoir-3", category: "room", roomSlug: "dortoir", alt: "Le dortoir de l'auberge, ambiance backpacker à La Réunion" },
];

function uploadBuffer(buf: Buffer, publicId: string): Promise<{ public_id: string; secure_url: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: "elizoziles", public_id: publicId, overwrite: true, resource_type: "image" },
        (err, res) => (err || !res ? reject(err || new Error("upload failed")) : resolve(res as any))
      )
      .end(buf);
  });
}

async function main() {
  const roomRows = await db.select().from(rooms);
  const idBySlug: Record<string, number> = {};
  for (const r of roomRows) idBySlug[r.slug] = r.id;

  console.log("Nettoyage de la table photos…");
  await db.delete(photos);

  let sort = 0;
  for (const it of ITEMS) {
    const buf = await readFile(path.join(MEDIA, it.file));
    const res = await uploadBuffer(buf, it.publicId);
    await db.insert(photos).values({
      publicId: res.public_id,
      url: res.secure_url,
      alt: it.alt,
      category: it.category,
      roomId: it.roomSlug ? idBySlug[it.roomSlug] ?? null : null,
      width: res.width,
      height: res.height,
      sortOrder: sort++,
    });
    console.log(`  ✓ ${it.category}${it.roomSlug ? "/" + it.roomSlug : ""} — ${res.secure_url}`);
  }

  await sql.end();
  console.log(`\n✅ ${ITEMS.length} photos uploadées sur Cloudinary et enregistrées.`);
}

main().catch((e) => {
  console.error("ERREUR upload:", e);
  process.exit(1);
});
