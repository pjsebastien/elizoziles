import Link from "next/link";
import { MapPin, Phone, Mail, Lock } from "lucide-react";
import { getSettings, getContent } from "@/lib/data";
import { Lambrequin } from "./Lambrequin";
import { FacebookIcon, InstagramIcon } from "./SocialIcons";

export async function SiteFooter() {
  const [s, c] = await Promise.all([getSettings(), getContent()]);
  const address = `${s.address_street || "7 Chemin de Mazeau"}, ${s.address_postal || "97424"} ${s.address_city || "Piton Saint-Leu"}`;
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-24 bg-basalte text-[#f3eadb]">
      <Lambrequin color="var(--basalte)" flip height={18} className="absolute inset-x-0 -top-[17px]" />

      <div className="u-container py-16">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="font-display text-2xl font-semibold">
              Éliz'O <span className="text-flamboyant">Z'Îles</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#f3eadb]/70">
              {c["footer.tagline"] ||
                "Auberge de jeunesse en case créole, vue océan, dans les hauteurs de Piton Saint-Leu, La Réunion."}
            </p>
            <p className="mt-5 font-display text-lg italic text-frangipani">
              {c["footer.creole"] || "Nou artrouv !"}
            </p>
          </div>

          <nav className="text-sm">
            <div className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#f3eadb]/50">
              Visiter
            </div>
            <ul className="space-y-2.5">
              <li><Link href="/chambres" className="hover:text-frangipani transition-colors">Les chambres</Link></li>
              <li><Link href="/dortoir" className="hover:text-frangipani transition-colors">Le dortoir</Link></li>
              <li><Link href="/tarifs" className="hover:text-frangipani transition-colors">Tarifs</Link></li>
              <li><Link href="/reservation" className="hover:text-frangipani transition-colors">Réserver</Link></li>
              <li><Link href="/contact" className="hover:text-frangipani transition-colors">Contact</Link></li>
            </ul>
          </nav>

          <div className="text-sm">
            <div className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#f3eadb]/50">
              Nous trouver
            </div>
            <ul className="space-y-3">
              <li className="flex gap-2.5">
                <MapPin size={17} className="mt-0.5 shrink-0 text-lagon-light" />
                <span className="text-[#f3eadb]/80">{address}<br />{s.address_region || "La Réunion"}</span>
              </li>
              {s.phone_mobile && (
                <li className="flex gap-2.5">
                  <Phone size={17} className="mt-0.5 shrink-0 text-lagon-light" />
                  <a href={`tel:${s.phone_mobile.replace(/\s/g, "")}`} className="hover:text-frangipani transition-colors">
                    {s.phone_mobile}
                  </a>
                </li>
              )}
              {s.contact_email_public && (
                <li className="flex gap-2.5">
                  <Mail size={17} className="mt-0.5 shrink-0 text-lagon-light" />
                  <a href={`mailto:${s.contact_email_public}`} className="hover:text-frangipani transition-colors break-all">
                    {s.contact_email_public}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div className="text-sm">
            <div className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#f3eadb]/50">
              Informations
            </div>
            <ul className="space-y-2.5">
              <li><Link href="/mentions-legales" className="text-[#f3eadb]/80 hover:text-frangipani transition-colors">Mentions légales</Link></li>
              <li><Link href="/politique-de-confidentialite" className="text-[#f3eadb]/80 hover:text-frangipani transition-colors">Confidentialité</Link></li>
              <li><Link href="/politique-de-cookies" className="text-[#f3eadb]/80 hover:text-frangipani transition-colors">Cookies</Link></li>
              <li className="pt-1">
                <span className="text-[#f3eadb]/50">Accueil 7j/7 · toute l'année</span>
              </li>
            </ul>
            {(s.facebook_url || s.instagram_url) && (
              <div className="mt-5 flex gap-3">
                {s.facebook_url && (
                  <a href={s.facebook_url} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-[#f3eadb] transition-colors hover:bg-frangipani hover:text-basalte">
                    <FacebookIcon size={18} />
                  </a>
                )}
                {s.instagram_url && (
                  <a href={s.instagram_url} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-[#f3eadb] transition-colors hover:bg-frangipani hover:text-basalte">
                    <InstagramIcon size={18} />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-6 text-xs text-[#f3eadb]/50 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>© {year} Éliz'O Z'Îles. Tous droits réservés.</span>
          <span>Case créole face à l'océan Indien · La Réunion 🌺</span>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 text-[#f3eadb]/40 transition-colors hover:text-frangipani"
            aria-label="Espace de gestion"
          >
            <Lock size={12} /> Gestion
          </Link>
        </div>
      </div>
    </footer>
  );
}
