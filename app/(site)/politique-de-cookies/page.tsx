import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Politique de cookies",
  description: "Le site Éliz'O Z'Îles n'utilise que des cookies strictement nécessaires à son fonctionnement.",
  alternates: { canonical: "/politique-de-cookies" },
  robots: { index: false, follow: true },
};

export default function CookiesPage() {
  return (
    <>
      <PageHeader eyebrow="Informations" title="Politique de cookies" />
      <section className="section pt-10">
        <div className="u-container">
          <div className="legal mx-auto max-w-prose">
            <p>
              Un cookie est un petit fichier déposé sur votre appareil lors de la visite d'un site. Nous avons
              fait le choix de la sobriété : <strong>ce site n'utilise que des cookies strictement nécessaires</strong>
              à son bon fonctionnement.
            </p>

            <h2>Cookies utilisés</h2>
            <ul>
              <li>
                <strong>Cookie de session (espace de gestion)</strong> : utilisé uniquement par la propriétaire de
                l'auberge pour rester connectée à son espace d'administration. Il n'est déposé qu'après connexion et
                ne concerne pas les visiteurs du site.
              </li>
            </ul>

            <h2>Ce que nous n'utilisons pas</h2>
            <p>
              Aucun cookie de publicité, de mesure d'audience (analytics) ou de réseau social n'est déposé. C'est
              pourquoi aucun bandeau de consentement n'est nécessaire pour naviguer sur ce site.
            </p>

            <h2>Contenus externes</h2>
            <p>
              Les photographies sont servies par Cloudinary. Un lien vers Google Maps peut être proposé sur la page
              contact : il ne s'active que si vous cliquez dessus, et vous êtes alors soumis à la politique de
              confidentialité de Google.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
