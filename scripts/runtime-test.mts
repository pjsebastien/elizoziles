// Test d'intégration runtime : frappe la vraie API + base, puis nettoie.
import { config } from "dotenv";
config({ path: ".env.local" });
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq, inArray } from "drizzle-orm";
import { rooms, reservationRequests, blockedPeriods } from "../lib/db/schema";

const BASE = process.env.SMOKE_BASE_URL || "http://localhost:3210";
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL!;
const sql = postgres(url, { max: 1, ssl: "require" });
const db = drizzle(sql, { schema: { rooms, reservationRequests, blockedPeriods } });

let pass = 0, fail = 0;
function check(name: string, cond: boolean, extra = "") {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name} ${extra}`); }
}
async function avail(room: string, ci: string, co: string, guests = 1) {
  const r = await fetch(`${BASE}/api/availability?room=${room}&checkIn=${ci}&checkOut=${co}&guests=${guests}`);
  return { status: r.status, body: (await r.json().catch(() => ({}))) as any };
}
const TEST_EMAIL = "rt-test@example.com";
const D = (n: number) => { const d = new Date(Date.UTC(2027, 0, 1)); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

await db.delete(reservationRequests).where(inArray(reservationRequests.email, [TEST_EMAIL]));

const balcon = (await db.select().from(rooms).where(eq(rooms.slug, "chambre-balcon")).limit(1))[0];
const dortoir = (await db.select().from(rooms).where(eq(rooms.slug, "dortoir")).limit(1))[0];

console.log("== Validation de l'API ==");
check("params manquants -> HTTP 400", (await avail("chambre-balcon", "", "")).status === 400);
check("chambre inconnue -> HTTP 404", (await avail("inexistante", D(0), D(2))).status === 404);
check("départ<arrivée -> available=false", (await avail("chambre-balcon", D(5), D(3))).body.available === false);
check("dates libres -> available=true", (await avail("chambre-balcon", D(0), D(2))).body.available === true);

console.log("== Cycle réservation (chambre privée) ==");
const [resa] = await db.insert(reservationRequests).values({
  roomId: balcon.id, roomLabel: "TEST", checkIn: D(10), checkOut: D(13),
  firstName: "RT", lastName: "Test", email: TEST_EMAIL, phone: "0", adults: 2, children: 0, status: "accepted",
}).returning();
check("chambre occupée -> false", (await avail("chambre-balcon", D(11), D(12))).body.available === false);
check("séjour adjacent (départ=arrivée) -> true", (await avail("chambre-balcon", D(13), D(15))).body.available === true);
check("autre chambre libre -> true", (await avail("chambre-double", D(11), D(12))).body.available === true);
await db.delete(reservationRequests).where(eq(reservationRequests.id, resa.id));
check("après suppression -> de nouveau libre", (await avail("chambre-balcon", D(11), D(12))).body.available === true);

console.log("== Dortoir : capacité en lits ==");
const [d1] = await db.insert(reservationRequests).values({
  roomId: dortoir.id, roomLabel: "TEST", checkIn: D(20), checkOut: D(22),
  firstName: "RT", lastName: "Test", email: TEST_EMAIL, phone: "0", adults: 4, children: 0, status: "accepted",
}).returning();
check("4 lits pris, 2 demandés -> true", (await avail("dortoir", D(20), D(22), 2)).body.available === true);
check("4 lits pris, 3 demandés -> false", (await avail("dortoir", D(20), D(22), 3)).body.available === false);
check("7 demandés > capacité -> false", (await avail("dortoir", D(20), D(22), 7)).body.available === false);
await db.delete(reservationRequests).where(eq(reservationRequests.id, d1.id));

console.log("== Blocage de toute l'auberge (roomId null) ==");
const [blk] = await db.insert(blockedPeriods).values({ roomId: null, startDate: D(30), endDate: D(31), reason: "TEST" }).returning();
check("blocage global -> balcon indispo", (await avail("chambre-balcon", D(30), D(31))).body.available === false);
check("blocage global -> dortoir indispo", (await avail("dortoir", D(30), D(31))).body.available === false);
check("hors blocage -> dispo", (await avail("chambre-double", D(32), D(33))).body.available === true);
await db.delete(blockedPeriods).where(eq(blockedPeriods.id, blk.id));

await db.delete(reservationRequests).where(inArray(reservationRequests.email, [TEST_EMAIL]));

console.log(`\n${fail === 0 ? "✅ TOUT PASSE" : "❌ ÉCHECS"} : ${pass} OK, ${fail} échec(s)`);
await sql.end();
process.exit(fail === 0 ? 0 : 1);
