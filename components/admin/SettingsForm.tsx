"use client";
import { useActionState } from "react";
import { saveSettings } from "@/app/admin/(app)/parametres/actions";
import type { SaveState } from "@/lib/admin-types";
import { SaveBar } from "./SaveBar";
import { HeroOverlayField } from "./HeroOverlayField";
import { cn } from "@/lib/utils";

function Field({
  name, label, defaultValue, type = "text", placeholder,
}: {
  name: string; label: string; defaultValue?: string; type?: string; placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input name={name} type={type} defaultValue={defaultValue} placeholder={placeholder} className="input" />
    </label>
  );
}

function Section({
  title, desc, children, cols = 2,
}: {
  title: string; desc?: string; children: React.ReactNode; cols?: 1 | 2;
}) {
  return (
    <section className="rounded-2xl border border-line bg-kaz p-5">
      <h2 className="font-display text-lg">{title}</h2>
      {desc && <p className="mt-0.5 text-sm text-vanille">{desc}</p>}
      <div className={cn("mt-3 grid gap-4", cols === 2 && "sm:grid-cols-2")}>{children}</div>
    </section>
  );
}

export function SettingsForm({ s, heroImage }: { s: Record<string, string>; heroImage?: string }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveSettings, {});
  return (
    <form action={action} className="space-y-6">
      <section className="rounded-2xl border-2 border-flamboyant/40 bg-flamboyant/5 p-5">
        <h2 className="font-display text-lg text-flamboyant">Adresse qui reçoit les demandes</h2>
        <p className="mb-3 mt-1 text-sm text-vanille">
          Les e-mails de nouvelles réservations et de contact arrivent à cette adresse.{" "}
          <strong className="text-basalte">Mettez votre propre adresse ici.</strong> Vous pouvez en indiquer
          plusieurs, séparées par une virgule.
        </p>
        <input
          name="notification_email"
          type="text"
          required
          defaultValue={s.notification_email}
          placeholder="vous@exemple.com, autre@exemple.com"
          className="input"
        />
      </section>

      <Section title="Photo d'accueil" desc="Réglez l'ombrage (le voile foncé posé sur la photo) pour que les textes restent bien lisibles. L'aperçu se met à jour en direct." cols={1}>
        <HeroOverlayField image={heroImage} strength={s.hero_overlay} color={s.hero_overlay_color} />
      </Section>

      <Section title="Coordonnées" desc="Affichées sur le site.">
        <Field name="phone_mobile" label="Téléphone mobile" defaultValue={s.phone_mobile} />
        <Field name="phone_fixe" label="Téléphone fixe" defaultValue={s.phone_fixe} />
        <Field name="whatsapp" label="Numéro WhatsApp" defaultValue={s.whatsapp} placeholder="0693..." />
        <Field name="contact_email_public" label="E-mail public" type="email" defaultValue={s.contact_email_public} />
        <Field name="checkin_time" label="Arrivée à partir de" defaultValue={s.checkin_time} placeholder="15:00" />
        <Field name="checkout_time" label="Départ avant" defaultValue={s.checkout_time} placeholder="11:00" />
      </Section>

      <Section title="Adresse">
        <Field name="address_street" label="Rue" defaultValue={s.address_street} />
        <Field name="address_postal" label="Code postal" defaultValue={s.address_postal} />
        <Field name="address_city" label="Ville" defaultValue={s.address_city} />
        <Field name="address_region" label="Région" defaultValue={s.address_region} />
      </Section>

      <Section title="Réseaux sociaux" desc="Laissez vide pour masquer le lien.">
        <Field name="facebook_url" label="Lien Facebook" defaultValue={s.facebook_url} placeholder="https://facebook.com/..." />
        <Field name="instagram_url" label="Lien Instagram" defaultValue={s.instagram_url} placeholder="https://instagram.com/..." />
      </Section>

      <Section title="Notes des avis" desc="Affichées au-dessus des avis clients.">
        <Field name="google_rating" label="Note Google" defaultValue={s.google_rating} placeholder="4.8" />
        <Field name="google_count" label="Nombre d'avis Google" defaultValue={s.google_count} placeholder="33" />
        <Field name="google_url" label="Lien avis Google" defaultValue={s.google_url} />
        <Field name="tripadvisor_rating" label="Note Tripadvisor" defaultValue={s.tripadvisor_rating} placeholder="4.5" />
        <Field name="tripadvisor_count" label="Nombre d'avis Tripadvisor" defaultValue={s.tripadvisor_count} placeholder="97" />
        <Field name="tripadvisor_url" label="Lien Tripadvisor" defaultValue={s.tripadvisor_url} />
      </Section>

      <Section title="Mentions tarifaires" cols={1}>
        <label className="block">
          <span className="label">Taxe de séjour</span>
          <textarea name="tourist_tax" rows={2} defaultValue={s.tourist_tax} className="textarea" />
        </label>
        <label className="block">
          <span className="label">Règle d'acompte</span>
          <textarea name="deposit_rule" rows={2} defaultValue={s.deposit_rule} className="textarea" />
        </label>
      </Section>

      <SaveBar pending={pending} state={state} />
    </form>
  );
}
