import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-kaz px-6 py-20 text-center">
      <p className="eyebrow mb-3">Erreur 404</p>
      <h1 className="font-display text-4xl leading-tight md:text-5xl">Cette page n'existe pas</h1>
      <p className="mt-4 max-w-md text-lg text-vanille">
        La page que vous cherchez a peut-être été déplacée, ou n'existe plus.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary btn-lg">Retour à l'accueil</Link>
        <Link href="/reservation" className="btn btn-secondary btn-lg">Réserver un séjour</Link>
      </div>
      <p className="mt-6 font-display italic text-frangipani">Nou artrouv !</p>
    </main>
  );
}
