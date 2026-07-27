import type { Config } from "tailwindcss";

/**
 * Palette "Kaz" — direction artistique 100% Réunion / créole.
 * Les couleurs pointent vers des variables CSS définies dans app/globals.css.
 * Flamboyant = actions (boutons), Lagon = liens/navigation, Frangipanier = décor.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx,mdx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        kaz: "var(--kaz)",
        sab: "var(--sab)",
        line: "var(--line)",
        basalte: "var(--basalte)",
        vanille: "var(--vanille)",
        flamboyant: {
          DEFAULT: "var(--flamboyant)",
          700: "var(--flamboyant-700)",
        },
        lagon: {
          DEFAULT: "var(--lagon)",
          light: "var(--lagon-300)",
        },
        canne: "var(--canne)",
        frangipani: "var(--frangipani)",
        lambrequin: "var(--lambrequin)",
      },
      fontFamily: {
        display: ["var(--font-display)", "Fraunces", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Hanken Grotesk", "system-ui", "sans-serif"],
      },
      maxWidth: {
        content: "76rem",
        prose: "42rem",
      },
      boxShadow: {
        warm: "0 18px 40px -20px rgba(34,28,21,0.35)",
        card: "0 2px 10px -3px rgba(34,28,21,0.14)",
        float: "0 12px 34px -12px rgba(34,28,21,0.28)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      letterSpacing: {
        eyebrow: "0.18em",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "ken-burns": {
          "0%": { transform: "scale(1)" },
          "100%": { transform: "scale(1.08)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both",
        "ken-burns": "ken-burns 18s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
