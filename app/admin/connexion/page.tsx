import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Connexion",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ConnexionPage() {
  if (await isAuthenticated()) redirect("/admin");
  return (
    <div className="flex min-h-screen items-center justify-center bg-sab p-5">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="font-display text-2xl">
            Éliz'O <span className="text-flamboyant">Z'Îles</span>
          </div>
          <p className="mt-1 text-sm text-vanille">Espace de gestion</p>
        </div>
        <div className="card p-6">
          <LoginForm />
        </div>
        <p className="mt-4 text-center text-xs text-vanille">
          Réservé à la gestion de l'auberge.
        </p>
      </div>
    </div>
  );
}
