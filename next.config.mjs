import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Le lint ne doit pas bloquer un deploiement Vercel.
  eslint: { ignoreDuringBuilds: true },
  images: {
    // Les photos sont servies (et optimisees) par Cloudinary.
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
  // Résolution explicite de l'alias "@" (fiable même avec un espace dans le chemin).
  webpack: (config) => {
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      "@": __dirname,
    };
    return config;
  },
};

export default nextConfig;
