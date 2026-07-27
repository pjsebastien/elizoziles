// Helpers de dates travaillant sur des chaînes ISO "YYYY-MM-DD" (sans heure/fuseau).
// Les nuits d'un séjour [arrivée, départ) sont demi-ouvertes : on occupe les nuits
// de checkIn (inclus) à checkOut (exclu).

const MONTHS_FR = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];
const DAYS_FR = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function isoToUTC(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function utcToISO(dt: Date): string {
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

export function addDaysISO(iso: string, n: number): string {
  const dt = isoToUTC(iso);
  dt.setUTCDate(dt.getUTCDate() + n);
  return utcToISO(dt);
}

export function diffNights(checkIn: string, checkOut: string): number {
  return Math.round(
    (isoToUTC(checkOut).getTime() - isoToUTC(checkIn).getTime()) / 86_400_000
  );
}

export function eachNightISO(checkIn: string, checkOut: string): string[] {
  const nights: string[] = [];
  let cur = checkIn;
  let guard = 0;
  while (cur < checkOut && guard < 3660) {
    nights.push(cur);
    cur = addDaysISO(cur, 1);
    guard++;
  }
  return nights;
}

// "Aujourd'hui" à l'heure de La Réunion (UTC+4, sans changement d'heure).
export function todayISO(): string {
  const reunion = new Date(Date.now() + 4 * 3_600_000);
  return `${reunion.getUTCFullYear()}-${pad2(reunion.getUTCMonth() + 1)}-${pad2(
    reunion.getUTCDate()
  )}`;
}

export function isValidISO(iso: unknown): iso is string {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const dt = isoToUTC(iso);
  // Rejette les dates impossibles normalisées silencieusement par Date.UTC (ex : 2025-02-30).
  return !Number.isNaN(dt.getTime()) && utcToISO(dt) === iso;
}

export function formatDateFr(iso: string, withWeekday = false): string {
  if (!isValidISO(iso)) return iso;
  const [y, m, d] = iso.split("-").map(Number);
  const base = `${d} ${MONTHS_FR[m - 1]} ${y}`;
  if (!withWeekday) return base;
  const wd = DAYS_FR[isoToUTC(iso).getUTCDay()];
  return `${wd} ${base}`;
}

export function formatDateShortFr(iso: string): string {
  if (!isValidISO(iso)) return iso;
  const [, m, d] = iso.split("-").map(Number);
  return `${pad2(d)}/${pad2(m)}`;
}

// Chevauchement de deux intervalles demi-ouverts [aStart, aEnd) et [bStart, bEnd).
export function rangeOverlaps(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export { MONTHS_FR, DAYS_FR };
