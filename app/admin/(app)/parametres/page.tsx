import { getSettings, getAllPhotos } from "@/lib/data";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { PasswordForm } from "@/components/admin/PasswordForm";

export const dynamic = "force-dynamic";

export default async function ParametresPage() {
  const [s, photos] = await Promise.all([getSettings(), getAllPhotos()]);
  const heroImage = photos.find((p) => p.category === "hero")?.url;
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl md:text-3xl">Paramètres</h1>
        <p className="mt-1 text-vanille">Vos coordonnées et l'adresse qui reçoit les demandes.</p>
      </header>
      <SettingsForm s={s} heroImage={heroImage} />
      <PasswordForm />
    </div>
  );
}
