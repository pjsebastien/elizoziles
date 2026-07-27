import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  center,
  className,
  light,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  center?: boolean;
  className?: string;
  light?: boolean;
}) {
  return (
    <div className={cn(center && "mx-auto text-center", "max-w-2xl", className)}>
      {eyebrow && (
        <p className={cn("eyebrow mb-3", center && "justify-center", light && "text-frangipani")}>
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          "font-display text-3xl leading-tight md:text-[2.5rem]",
          light ? "text-white" : "text-basalte"
        )}
      >
        {title}
      </h2>
      {intro && (
        <p className={cn("mt-4 text-lg leading-relaxed", light ? "text-white/80" : "text-vanille")}>
          {intro}
        </p>
      )}
    </div>
  );
}
