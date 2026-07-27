import type { Metadata } from "next";
import { getSettings } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Comment l'auberge Éliz'O Z'Îles collecte et protège vos données personnelles (RGPD).",
  alternates: { canonical: "/politique-de-confidentialite" },
  robots: { index: false, follow: true },
};

export default async function ConfidentialitePage() {
  const s = await getSettings();
  return (
    <>
      <PageHeader eyebrow="Informations" title="Politique de confidentialité" />
      <section className="section pt-10">
        <div className="u-container">
          <div className="legal mx-auto max-w-prose">
            <p>
              L'auberge Éliz'O Z'Îles attache une grande importance au respect de votre vie privée. Cette page
              explique quelles données nous collectons, pourquoi, et quels sont vos droits.
            </p>

            <h2>Responsable du traitement</h2>
            <p>
              {s.legal_owner || "Elise Rollet"}, {s.legal_company || "Elizoziles"}, {s.address_street}, {s.address_postal} {s.address_city}.
              Contact : <a href={`mailto:${s.contact_email_public}`}>{s.contact_email_public}</a>.
            </p>

            <h2>Données que nous collectons</h2>
            <p>Nous collectons uniquement les données que vous nous transmettez volontairement :</p>
            <ul>
              <li><strong>Demande de réservation</strong> : nom, prénom, e-mail, téléphone, dates de séjour, type d'hébergement, nombre de voyageurs et votre éventuel message.</li>
              <li><strong>Formulaire de contact</strong> : nom, e-mail et message.</li>
            </ul>

            <h2>Pourquoi ces données</h2>
            <p>
              Ces informations servent exclusivement à traiter votre demande de réservation, à vous recontacter
              pour confirmer votre séjour, et à répondre à vos questions. Elles ne sont jamais vendues ni utilisées
              à des fins publicitaires.
            </p>

            <h2>Qui y a accès</h2>
            <p>
              Seule l'auberge accède à vos données. Elles transitent par des prestataires techniques nécessaires
              au fonctionnement du site : hébergement (Vercel), base de données (Neon), envoi d'e-mails (Resend)
              et stockage des images (Cloudinary). Certains de ces prestataires peuvent héberger des données aux
              États-Unis, avec les garanties contractuelles appropriées.
            </p>

            <h2>Durée de conservation</h2>
            <p>
              Les demandes de réservation et messages sont conservés le temps nécessaire au traitement de votre
              demande et à la gestion de la relation, puis archivés ou supprimés.
            </p>

            <h2>Vos droits</h2>
            <p>
              Conformément au Règlement Général sur la Protection des Données (RGPD), vous disposez d'un droit
              d'accès, de rectification, d'effacement, de limitation et d'opposition concernant vos données. Pour
              exercer ces droits, écrivez-nous à <a href={`mailto:${s.contact_email_public}`}>{s.contact_email_public}</a>.
            </p>

            <h2>Cookies</h2>
            <p>
              Ce site n'utilise pas de cookies publicitaires ni de traceurs. Voir notre{" "}
              <a href="/politique-de-cookies">politique de cookies</a>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
