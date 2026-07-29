// Ombrage (voile sombre) de la photo d'accueil, réglable depuis le back-office.
// Fonction PURE partagée par le hero (serveur) et l'aperçu du back-office (client),
// pour que le rendu soit strictement identique des deux côtés.

export const HERO_OVERLAY_COLORS = [
  { key: "sombre", label: "Sombre", rgb: "15,11,7" },
  { key: "gris", label: "Gris", rgb: "42,44,50" },
  { key: "nuit", label: "Bleu nuit", rgb: "11,22,40" },
  { key: "chaud", label: "Chaud", rgb: "45,27,13" },
] as const;

export const HERO_OVERLAY_DEFAULT_STRENGTH = 80;
export const HERO_OVERLAY_DEFAULT_COLOR = "sombre";

export function overlayRgb(color: string | undefined): string {
  return (HERO_OVERLAY_COLORS.find((c) => c.key === color) ?? HERO_OVERLAY_COLORS[0]).rgb;
}

export function overlayStrength(value: string | number | undefined): number {
  const n = typeof value === "number" ? value : parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(n)) return HERO_OVERLAY_DEFAULT_STRENGTH;
  return Math.max(0, Math.min(100, n));
}

/** Renvoie les deux dégradés CSS (vertical + latéral) du voile d'assombrissement. */
export function heroOverlayGradients(strength: string | number | undefined, color: string | undefined) {
  const s = overlayStrength(strength) / 100;
  const rgb = overlayRgb(color);
  const r = (n: number) => Math.round(n * 1000) / 1000;
  return {
    vertical: `linear-gradient(to top, rgba(${rgb},${r(s)}) 0%, rgba(${rgb},${r(s * 0.8)}) 45%, rgba(${rgb},${r(s * 0.65)}) 100%)`,
    horizontal: `linear-gradient(to right, rgba(${rgb},${r(s * 0.6)}) 0%, rgba(${rgb},${r(s * 0.16)}) 55%, rgba(${rgb},0) 100%)`,
  };
}
