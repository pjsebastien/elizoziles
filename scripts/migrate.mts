import { config } from "dotenv";
config({ path: ".env.local" });

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

// Migrations sur la connexion DIRECTE (non poolée) : recommandé pour le DDL.
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL manquant dans .env.local");
  process.exit(1);
}

const sql = postgres(url, { max: 1, ssl: "require" });
const db = drizzle(sql);

console.log("Application des migrations sur Neon…");
await migrate(db, { migrationsFolder: "drizzle" });
await sql.end();
console.log("✅ Migrations appliquées.");
