import type { Metadata } from "next";
import { getSettings } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales du site de l'auberge de jeunesse Éliz'O Z'Îles, Piton Saint-Leu, La Réunion.",
  alternates: { canonical: "/mentions-legales" },
  robots: { index: false, follow: true },
};

export default async function MentionsLegalesPage() {
  const s = await getSettings();
  return (
    <>
      <PageHeader eyebrow="Informations" title="Mentions légales" />
      <section className="section pt-10">
        <div className="u-container">
          <div className="legal mx-auto max-w-prose">
            <h2>Éditeur du site</h2>
            <p>
              Le présent site est édité par <strong>{s.legal_company || "Elizoziles"}</strong>, représentée
              par <strong>{s.legal_owner || "Elise Rollet"}</strong>, directrice de la publication.
            </p>
            <ul>
              <li>Adresse : {s.address_street}, {s.address_postal} {s.address_city}, {s.address_region}</li>
              <li>Téléphone : {s.phone_mobile}{s.phone_fixe ? ` / ${s.phone_fixe}` : ""}</li>
              <li>E-mail : <a href={`mailto:${s.contact_email_public}`}>{s.contact_email_public}</a></li>
              {s.legal_siret && <li>SIRET : {s.legal_siret}</li>}
            </ul>

            <h2>Hébergement</h2>
            <p>
              Le site est hébergé par <strong>Vercel Inc.</strong>, 340 S Lemon Ave #4133, Walnut, CA 91789,
              États-Unis, <a href="https://vercel.com" target="_blank" rel="noopener noreferrer">vercel.com</a>.
              La base de données et le stockage des images sont assurés par des prestataires techniques
              (Neon, Cloudinary) et l'envoi des e-mails par Resend.
            </p>

            <h2>Propriété intellectuelle</h2>
            <p>
              L'ensemble des contenus de ce site (textes, photographies, éléments graphiques) est la propriété
              de l'auberge Éliz'O Z'Îles, sauf mention contraire. Toute reproduction, représentation ou
              diffusion, totale ou partielle, sans autorisation écrite préalable, est interdite et constituerait
              une contrefaçon. Toute demande peut être adressée à <a href={`mailto:${s.contact_email_public}`}>{s.contact_email_public}</a>.
            </p>

            <h2>Données personnelles</h2>
            <p>
              Le traitement de vos données personnelles est décrit dans notre{" "}
              <a href="/politique-de-confidentialite">politique de confidentialité</a>. Conformément au RGPD,
              vous disposez d'un droit d'accès, de rectification, d'opposition et d'effacement de vos données.
            </p>

            <h2>Responsabilité</h2>
            <p>
              Les informations diffusées sur ce site le sont à titre indicatif et peuvent être modifiées à tout
              moment. L'auberge s'efforce d'assurer l'exactitude des informations, sans pouvoir en garantir le
              caractère exhaustif.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
