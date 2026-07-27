import { Star } from "lucide-react";
import type { Review } from "@/lib/db/schema";
import { SectionHeading } from "./SectionHeading";
import { Reveal } from "./Reveal";

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex text-frangipani" aria-label={`${n} sur 5`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} size={15} fill={i < n ? "currentColor" : "none"} className={i < n ? "" : "text-line"} />
      ))}
    </span>
  );
}

function AggregateBadge({
  source,
  rating,
  count,
  href,
}: {
  source: string;
  rating: string;
  count: string;
  href?: string;
}) {
  const inner = (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-kaz px-5 py-3 shadow-card">
      <span className="font-display text-2xl text-basalte">{rating.replace(".", ",")}</span>
      <span className="text-left">
        <Stars n={Math.round(parseFloat(rating))} />
        <span className="block text-xs text-vanille">
          {source} · {count} avis
        </span>
      </span>
    </div>
  );
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="transition-transform hover:-translate-y-0.5">
      {inner}
    </a>
  ) : (
    inner
  );
}

export function Reviews({
  reviews,
  google,
  tripadvisor,
}: {
  reviews: Review[];
  google?: { rating?: string; count?: string; url?: string };
  tripadvisor?: { rating?: string; count?: string; url?: string };
}) {
  if (!reviews.length) return null;

  return (
    <section className="section">
      <div className="u-container">
        <Reveal>
          <SectionHeading
            center
            eyebrow="Ils ont séjourné ici"
            title="Ce que disent les voyageurs"
          />
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {google?.rating && (
              <AggregateBadge source="Google" rating={google.rating} count={google.count || ""} href={google.url || undefined} />
            )}
            {tripadvisor?.rating && (
              <AggregateBadge source="Tripadvisor" rating={tripadvisor.rating} count={tripadvisor.count || ""} href={tripadvisor.url || undefined} />
            )}
          </div>
        </Reveal>

        <div className="mt-10 gap-5 [column-fill:_balance] sm:columns-2 lg:columns-3">
          {reviews.map((r, i) => (
            <Reveal key={r.id} delay={(i % 3) * 80} className="mb-5 break-inside-avoid">
              <figure className="rounded-2xl border border-line bg-kaz p-5 shadow-card">
                <div className="mb-3 flex items-center justify-between">
                  <Stars n={r.rating} />
                  <span className="text-xs uppercase tracking-wider text-vanille">{r.source === "tripadvisor" ? "Tripadvisor" : "Google"}</span>
                </div>
                <blockquote className="text-[0.95rem] leading-relaxed text-basalte/85">« {r.text} »</blockquote>
                <figcaption className="mt-3 text-sm">
                  <span className="font-semibold text-basalte">{r.author}</span>
                  {r.relativeDate && <span className="text-vanille"> · {r.relativeDate}</span>}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
