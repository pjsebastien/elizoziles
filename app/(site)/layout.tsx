import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getSettings } from "@/lib/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <>
      <SiteHeader phone={s.phone_mobile} />
      <main className="min-h-screen">{children}</main>
      <SiteFooter />
    </>
  );
}
