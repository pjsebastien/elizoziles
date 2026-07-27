"use client";
import { useId } from "react";

/**
 * Lambrequin :la dentelle de bois créole (motif signature).
 * Une frise de pendentifs qui se répète sur toute la largeur.
 * À n'utiliser qu'à quelques endroits clés (bas du hero, haut du footer, séparateur).
 */
export function Lambrequin({
  color = "var(--lambrequin)",
  height = 16,
  tooth = 30,
  flip = false,
  className,
}: {
  color?: string;
  height?: number;
  tooth?: number;
  flip?: boolean;
  className?: string;
}) {
  const raw = useId();
  const pid = "lamb-" + raw.replace(/[^a-zA-Z0-9]/g, "");
  const shoulder = height * 0.32;
  // Pendentif : plein en haut, deux courbes qui rejoignent une pointe arrondie en bas.
  const d = `M0 0 H${tooth} V${shoulder} Q${tooth} ${height} ${tooth / 2} ${height} Q0 ${height} 0 ${shoulder} Z`;

  return (
    <div
      className={className}
      aria-hidden="true"
      style={{ lineHeight: 0, transform: flip ? "scaleY(-1)" : undefined }}
    >
      <svg width="100%" height={height} style={{ display: "block" }} preserveAspectRatio="none">
        <defs>
          <pattern id={pid} x="0" y="0" width={tooth} height={height} patternUnits="userSpaceOnUse">
            <path d={d} fill={color} />
          </pattern>
        </defs>
        <rect x="0" y="0" width="100%" height={height} fill={`url(#${pid})`} />
      </svg>
    </div>
  );
}
