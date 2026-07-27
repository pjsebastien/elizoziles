"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/chambres", label: "Les chambres" },
  { href: "/dortoir", label: "Le dortoir" },
  { href: "/tarifs", label: "Tarifs" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ phone }: { phone?: string }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // En haut de la page d'accueil : en-tête transparent sur le hero (texte clair).
  const transparent = isHome && !scrolled && !open;

  return (
    <>
      <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        transparent
          ? "bg-transparent"
          : "bg-kaz/90 backdrop-blur-md border-b border-line shadow-[0_2px_20px_-16px_rgba(34,28,21,0.5)]"
      )}
    >
      <div className="u-container flex h-16 items-center justify-between gap-4 md:h-[4.5rem]">
        <Link
          href="/"
          className={cn(
            "font-display text-xl md:text-[1.4rem] font-semibold tracking-tight transition-colors",
            transparent ? "text-white" : "text-basalte"
          )}
          aria-label="Éliz'O Z'Îles, accueil"
        >
          Éliz'O <span className={transparent ? "text-white" : "text-flamboyant"}>Z'Îles</span>
        </Link>

        {/* Navigation bureau */}
        <nav className="hidden items-center gap-7 md:flex">
          {NAV.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-[0.95rem] font-medium transition-colors relative",
                  transparent
                    ? "text-white/90 hover:text-white"
                    : active
                      ? "text-flamboyant"
                      : "text-basalte/80 hover:text-basalte"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <Link href="/reservation" className="btn btn-primary">
            Réserver
          </Link>
        </nav>

        {/* Burger mobile */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "inline-flex h-11 w-11 items-center justify-center rounded-full md:hidden transition-colors",
            transparent ? "text-white hover:bg-white/10" : "text-basalte hover:bg-basalte/10"
          )}
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={open}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      </header>

      {/* Menu mobile plein écran — HORS du header (dont le backdrop-blur piégerait le position:fixed) */}
      {open && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-kaz md:hidden">
          <div className="u-container flex h-16 items-center justify-between border-b border-line">
            <Link href="/" className="font-display text-xl font-semibold tracking-tight text-basalte" aria-label="Éliz'O Z'Îles, accueil">
              Éliz'O <span className="text-flamboyant">Z'Îles</span>
            </Link>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-basalte transition-colors hover:bg-basalte/10"
              aria-label="Fermer le menu"
            >
              <X size={24} />
            </button>
          </div>
          <nav className="u-container flex flex-1 flex-col gap-1 overflow-y-auto py-6">
            <Link href="/" className="rounded-xl px-4 py-4 text-lg font-medium hover:bg-sab">Accueil</Link>
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="rounded-xl px-4 py-4 text-lg font-medium hover:bg-sab">
                {item.label}
              </Link>
            ))}
            <Link href="/reservation" className="btn btn-primary btn-lg mt-4">Réserver un séjour</Link>
            {phone && (
              <a href={`tel:${phone.replace(/\s/g, "")}`} className="mt-3 inline-flex items-center justify-center gap-2 py-3 font-semibold text-lagon">
                <Phone size={18} /> {phone}
              </a>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
