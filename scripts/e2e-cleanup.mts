// Supprime les données créées par les tests end-to-end.
import { config } from "dotenv";
config({ path: ".env.local" });
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { inArray } from "drizzle-orm";
import { reservationRequests, contactMessages } from "../lib/db/schema";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL!;
const sql = postgres(url, { max: 1, ssl: "require" });
const db = drizzle(sql, { schema: { reservationRequests, contactMessages } });

const emails = ["e2e-test@example.com"];
const r = await db.delete(reservationRequests).where(inArray(reservationRequests.email, emails)).returning();
const m = await db.delete(contactMessages).where(inArray(contactMessages.email, emails)).returning();
console.log(`Nettoyage E2E : ${r.length} réservation(s), ${m.length} message(s) supprimé(s).`);
await sql.end();
