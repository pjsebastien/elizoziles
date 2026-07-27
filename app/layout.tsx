import type { Metadata, Viewport } from "next";
import { Fraunces, Hanken_Grotesk } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  style: ["normal", "italic"],
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
// Image de partage (Open Graph) : le hero, recadré en 1200x630 par Cloudinary.
const OG_IMAGE =
  "https://res.cloudinary.com/nkh0scyg/image/upload/c_fill,w_1200,h_630,g_auto,q_auto/elizoziles/hero-ocean-varangue.jpg";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Éliz'O Z'Îles, auberge de jeunesse à Piton Saint-Leu, La Réunion",
    template: "%s · Éliz'O Z'Îles",
  },
  description:
    "Auberge de jeunesse en case créole, vue mer, dans les hauteurs de Piton Saint-Leu (ouest de La Réunion). Chambres et dortoir dès 19 €/nuit, accueil 7j/7.",
  keywords: [
    "auberge de jeunesse La Réunion",
    "auberge de jeunesse Saint-Leu",
    "auberge de jeunesse Piton Saint-Leu",
    "backpacker La Réunion",
    "hébergement pas cher La Réunion",
    "dortoir Saint-Leu",
    "case créole La Réunion",
  ],
  authors: [{ name: "Éliz'O Z'Îles" }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Éliz'O Z'Îles",
    title: "Éliz'O Z'Îles, auberge de jeunesse à Piton Saint-Leu, La Réunion",
    description:
      "Une case créole vue mer dans les hauteurs de Saint-Leu. Chambres et dortoir dès 19 €/nuit, ambiance backpacker.",
    url: SITE_URL,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Vue sur l'océan depuis l'auberge Éliz'O Z'Îles à Piton Saint-Leu" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Éliz'O Z'Îles, auberge de jeunesse à Piton Saint-Leu",
    description: "Une case créole vue mer dans les hauteurs de Saint-Leu, La Réunion. Chambres et dortoir dès 19 €/nuit.",
    images: [OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  themeColor: "#fbf6ec",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${fraunces.variable} ${hanken.variable}`}>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="" />
      </head>
      <body>{children}</body>
    </html>
  );
}
