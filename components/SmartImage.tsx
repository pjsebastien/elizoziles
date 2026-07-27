import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Image avec repli élégant : si aucune source n'est fournie (photo pas encore
 * ajoutée par Elise), on affiche un dégradé chaud plutôt qu'une image cassée.
 */
export function SmartImage({
  src,
  alt = "",
  fill,
  width,
  height,
  className,
  sizes,
  priority,
  label,
}: {
  src?: string | null;
  alt?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
  label?: string;
}) {
  if (!src) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-sab via-line to-sab",
          className
        )}
        aria-hidden="true"
      >
        {label && <span className="font-display text-sm italic text-vanille/50">{label}</span>}
      </div>
    );
  }
  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes || "100vw"}
        className={cn("object-cover", className)}
        priority={priority}
      />
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={width || 1200}
      height={height || 800}
      sizes={sizes}
      className={className}
      priority={priority}
    />
  );
}
