import { getContentGrouped, getAllFaq } from "@/lib/data";
import { ContentForm } from "@/components/admin/ContentForm";
import { FaqManager } from "@/components/admin/FaqManager";

export const dynamic = "force-dynamic";

export default async function ContenuPage() {
  const [content, faqItems] = await Promise.all([getContentGrouped(), getAllFaq()]);
  return (
    <div className="space-y-10">
      <header>
        <h1 className="font-display text-2xl md:text-3xl">Textes du site</h1>
        <p className="mt-1 text-vanille">Modifiez les textes affichés sur le site public.</p>
      </header>

      <ContentForm items={content} />

      <div>
        <h2 className="mb-3 font-display text-xl">Questions fréquentes (FAQ)</h2>
        <FaqManager items={faqItems} />
      </div>
    </div>
  );
}
