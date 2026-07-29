import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { timingSafeEqual, createHash, scryptSync, randomBytes } from "node:crypto";
import { getDb, settings } from "@/lib/db";
import { eq } from "drizzle-orm";

const COOKIE = "elizo_admin";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 jours

function secretKey(): Uint8Array {
  const raw = process.env.AUTH_SECRET;
  if (!raw || raw.length < 16) {
    // En production, on refuse de démarrer avec un secret manquant/faible (fail-safe).
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET manquant ou trop court en production.");
    }
    return new TextEncoder().encode("dev-secret-local-uniquement-non-securise");
  }
  return new TextEncoder().encode(raw);
}

const PW_KEY = "admin_password_hash";

/** Fabrique un hash sécurisé (scrypt + sel aléatoire) pour stocker un mot de passe. */
export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 32);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

function verifyHashed(input: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  try {
    const salt = Buffer.from(parts[1], "hex");
    const expected = Buffer.from(parts[2], "hex");
    const actual = scryptSync(input, salt, expected.length);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

async function storedPasswordHash(): Promise<string | null> {
  try {
    const rows = await getDb().select().from(settings).where(eq(settings.key, PW_KEY)).limit(1);
    return rows[0]?.value || null;
  } catch {
    return null; // base indisponible : on retombe sur la variable d'environnement
  }
}

/**
 * Compare le mot de passe saisi au mot de passe admin (temps constant).
 * Priorité au mot de passe défini par Elise (stocké en base) ; à défaut, repli sur ADMIN_PASSWORD (Vercel).
 */
export async function verifyPassword(input: string): Promise<boolean> {
  if (!input) return false;
  const stored = await storedPasswordHash();
  if (stored) return verifyHashed(input, stored);
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected) return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function createToken(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secretKey());
}

export async function setSessionCookie(): Promise<void> {
  const token = await createToken();
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function isAuthenticated(): Promise<boolean> {
  try {
    const store = await cookies();
    const token = store.get(COOKIE)?.value;
    if (!token) return false;
    const { payload } = await jwtVerify(token, secretKey());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

/** À appeler en tête des pages back-office : redirige vers la connexion si besoin. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAuthenticated())) redirect("/admin/connexion");
}
