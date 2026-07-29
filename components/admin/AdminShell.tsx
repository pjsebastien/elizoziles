"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Menu, X, LayoutList, CalendarDays, BedDouble, Image as ImageIcon, Images,
  FileText, Star, Mail, Settings, BookOpen, StickyNote, LogOut, ExternalLink,
} from "lucide-react";
import { logout } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Demandes", icon: LayoutList, exact: true },
  { href: "/admin/calendrier", label: "Calendrier", icon: CalendarDays },
  { href: "/admin/chambres", label: "Chambres & tarifs", icon: BedDouble },
  { href: "/admin/photos", label: "Photos", icon: ImageIcon },
  { href: "/admin/bibliotheque", label: "Bibliothèque", icon: Images },
  { href: "/admin/contenu", label: "Textes du site", icon: FileText },
  { href: "/admin/avis", label: "Avis", icon: Star },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/parametres", label: "Paramètres", icon: Settings },
  { href: "/admin/remarques", label: "Remarques", icon: StickyNote },
  { href: "/admin/mode-emploi", label: "Mode d'emploi", icon: BookOpen },
];

export function AdminShell({
  children,
  pendingCount,
  unreadCount,
}: {
  children: React.ReactNode;
  pendingCount: number;
  unreadCount: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (item: (typeof NAV)[number]) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);
  const badgeFor = (href: string) =>
    href === "/admin" ? pendingCount : href === "/admin/messages" ? unreadCount : 0;

  const NavList = (
    <nav className="space-y-1">
      {NAV.map((item) => {
        const active = isActive(item);
        const b = badgeFor(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-3 text-[0.95rem] font-medium transition-colors",
              active ? "bg-flamboyant text-white" : "text-basalte hover:bg-sab"
            )}
          >
            <item.icon size={20} className="shrink-0" />
            <span className="flex-1">{item.label}</span>
            {b > 0 && (
              <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", active ? "bg-white text-flamboyant" : "bg-flamboyant text-white")}>
                {b}
              </span>
            )}
          </Link>
        );
      })}
      <Link
        href="/"
        target="_blank"
        className="flex items-center gap-3 rounded-xl px-3 py-3 text-[0.95rem] font-medium text-lagon transition-colors hover:bg-sab"
      >
        <ExternalLink size={20} className="shrink-0" /> Voir le site
      </Link>
      <form action={logout}>
        <button type="submit" className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-[0.95rem] font-medium text-basalte hover:bg-sab">
          <LogOut size={20} className="shrink-0" /> Déconnexion
        </button>
      </form>
    </nav>
  );

  return (
    <div className="min-h-screen bg-sab">
      {/* Barre du haut (mobile) */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-kaz px-4 md:hidden">
        <Link href="/admin" className="font-display text-lg">
          Éliz'O <span className="text-flamboyant">Z'Îles</span>
        </Link>
        <button
          onClick={() => setOpen((v) => !v)}
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-sab"
          aria-label="Menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
          {!open && pendingCount + unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-flamboyant" />
          )}
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 top-14 z-40 overflow-y-auto bg-kaz p-4 md:hidden">{NavList}</div>
      )}

      {/* Sidebar (bureau) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col overflow-y-auto border-r border-line bg-kaz p-4 md:flex">
        <Link href="/admin" className="mb-6 px-2 font-display text-xl leading-tight">
          Éliz'O <span className="text-flamboyant">Z'Îles</span>
          <span className="mt-0.5 block font-sans text-xs font-normal text-vanille">Espace de gestion</span>
        </Link>
        {NavList}
      </aside>

      <main className="md:pl-64">
        <div className="mx-auto max-w-4xl p-4 md:p-8">{children}</div>
      </main>
    </div>
  );
}
