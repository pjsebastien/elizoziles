import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Client Postgres (Neon) partagé.
 * On mémorise l'instance sur globalThis pour éviter d'ouvrir trop de connexions
 * pendant le hot-reload en dev et entre invocations serverless en prod.
 * prepare:false => compatible avec le pooler Neon (PgBouncer, mode transaction).
 */
const globalForDb = globalThis as unknown as {
  __pgClient?: ReturnType<typeof postgres>;
  __drizzleDb?: ReturnType<typeof drizzle<typeof schema>>;
};

function init() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL manquant. Renseigne-le dans .env.local (chaîne de connexion Neon)."
    );
  }
  const client =
    globalForDb.__pgClient ?? postgres(url, { prepare: false, ssl: "require", max: 1 });
  globalForDb.__pgClient = client;
  const db = globalForDb.__drizzleDb ?? drizzle(client, { schema });
  globalForDb.__drizzleDb = db;
  return db;
}

export function getDb() {
  return globalForDb.__drizzleDb ?? init();
}

export { schema };
export * from "./schema";
