import type { Metadata } from "next";
import { MapPin, Phone, Mail, MessageCircle, Clock } from "lucide-react";
import { getContent, getSettings } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contactez l'auberge de jeunesse Éliz'O Z'Îles à Piton Saint-Leu (La Réunion) : téléphone, WhatsApp, e-mail et formulaire. Une équipe qui répond vite, 7j/7.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const [c, s] = await Promise.all([getContent(), getSettings()]);
  const address = `${s.address_street}, ${s.address_postal} ${s.address_city}, ${s.address_region}`;
  const mapsQuery = encodeURIComponent(`Éliz'O Z'Îles, ${address}`);

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title={c["contact.intro.title"] || "Une question ? Écrivez à Elise"}
        subtitle={c["contact.intro.text"]}
      />
      <section className="section">
        <div className="u-container grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div className="max-w-xl">
            <ContactForm />
          </div>

          <div className="space-y-4">
            <InfoRow icon={<MapPin size={20} />} title="Adresse">
              {s.address_street}
              <br />
              {s.address_postal} {s.address_city}, {s.address_region}
              <br />
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="link-gold mt-1 inline-block"
              >
                Voir sur Google Maps
              </a>
            </InfoRow>

            {s.phone_mobile && (
              <InfoRow icon={<Phone size={20} />} title="Téléphone">
                <a href={`tel:${s.phone_mobile.replace(/\s/g, "")}`} className="hover:text-lagon">{s.phone_mobile}</a>
                {s.phone_fixe && (
                  <>
                    <br />
                    <a href={`tel:${s.phone_fixe.replace(/\s/g, "")}`} className="text-vanille hover:text-lagon">{s.phone_fixe} (fixe)</a>
                  </>
                )}
              </InfoRow>
            )}

            {s.whatsapp && (
              <InfoRow icon={<MessageCircle size={20} />} title="WhatsApp">
                <a
                  href={`https://wa.me/262${s.whatsapp.replace(/^0/, "").replace(/\s/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-lagon"
                >
                  Discuter sur WhatsApp
                </a>
              </InfoRow>
            )}

            {s.contact_email_public && (
              <InfoRow icon={<Mail size={20} />} title="E-mail">
                <a href={`mailto:${s.contact_email_public}`} className="break-all hover:text-lagon">{s.contact_email_public}</a>
              </InfoRow>
            )}

            <InfoRow icon={<Clock size={20} />} title="Horaires">
              Accueil 7j/7, toute l'année.
              <br />
              Arrivée à partir de {s.checkin_time || "15:00"} · départ avant {s.checkout_time || "11:00"}.
            </InfoRow>
          </div>
        </div>
      </section>
    </>
  );
}

function InfoRow({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4 rounded-2xl border border-line bg-kaz p-5">
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-lagon/10 text-lagon">
        {icon}
      </span>
      <div>
        <div className="font-semibold text-basalte">{title}</div>
        <div className="mt-0.5 text-sm leading-relaxed text-vanille">{children}</div>
      </div>
    </div>
  );
}
