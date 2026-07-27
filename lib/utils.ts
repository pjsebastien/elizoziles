import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEuro(n: number | null | undefined): string {
  if (n == null) return "";
  return `${n} €`;
}

/** Slugify simple (accents retirés) :pour d'éventuels identifiants. */
export function slugify(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function initials(first: string, last: string): string {
  return `${(first || "").charAt(0)}${(last || "").charAt(0)}`.toUpperCase();
}
