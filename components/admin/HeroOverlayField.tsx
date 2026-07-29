"use client";
import { useState } from "react";
import {
  HERO_OVERLAY_COLORS,
  heroOverlayGradients,
  overlayStrength,
  HERO_OVERLAY_DEFAULT_COLOR,
} from "@/lib/hero-overlay";
import { cn } from "@/lib/utils";

export function HeroOverlayField({
  image,
  strength: initStrength,
  color: initColor,
}: {
  image?: string;
  strength?: string;
  color?: string;
}) {
  const [strength, setStrength] = useState(() => overlayStrength(initStrength));
  const [color, setColor] = useState(initColor || HERO_OVERLAY_DEFAULT_COLOR);
  const g = heroOverlayGradients(strength, color);

  return (
    <div className="space-y-4">
      {/* Aperçu en direct */}
      <div className="relative h-52 w-full overflow-hidden rounded-xl bg-basalte">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#173a34] to-[#0e6b63]" />
        )}
        <div className="absolute inset-0" style={{ background: g.vertical }} />
        <div className="absolute inset-0" style={{ background: g.horizontal }} />
        <div className="relative z-10 flex h-full flex-col justify-center p-5">
          <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-frangipani">Bienvéni dann nout kaz</p>
          <p className="mt-1 max-w-[16rem] font-display text-xl leading-tight text-white">
            L&apos;auberge de jeunesse en case créole
          </p>
          <p className="mt-1 text-sm text-white/90">Aperçu du texte sur la photo</p>
        </div>
      </div>

      {/* Intensité */}
      <label className="block">
        <span className="label">Assombrissement : {strength}%</span>
        <input
          type="range"
          min={0}
          max={100}
          value={strength}
          onChange={(e) => setStrength(Number(e.target.value))}
          className="w-full accent-flamboyant"
        />
        <input type="hidden" name="hero_overlay" value={strength} />
        <p className="mt-1 text-xs text-vanille">
          Vers la gauche : photo plus claire. Vers la droite : texte plus lisible sur une photo claire.
        </p>
      </label>

      {/* Couleur */}
      <div>
        <span className="label">Couleur de l&apos;ombrage</span>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {HERO_OVERLAY_COLORS.map((c) => (
            <button
              type="button"
              key={c.key}
              onClick={() => setColor(c.key)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors",
                color === c.key ? "border-flamboyant bg-flamboyant/10 font-semibold text-basalte" : "border-line text-vanille hover:border-flamboyant/50"
              )}
            >
              <span className="inline-block h-4 w-4 rounded-full ring-1 ring-line" style={{ backgroundColor: `rgb(${c.rgb})` }} />
              {c.label}
            </button>
          ))}
        </div>
        <input type="hidden" name="hero_overlay_color" value={color} />
      </div>
    </div>
  );
}
