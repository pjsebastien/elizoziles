import type { MetadataRoute } from "next";
import { getActiveRooms } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const now = new Date();

  let rooms: Awaited<ReturnType<typeof getActiveRooms>> = [];
  try {
    rooms = await getActiveRooms();
  } catch {
    rooms = [];
  }

  const roomUrls: MetadataRoute.Sitemap = rooms
    .filter((r) => r.kind !== "dortoir")
    .map((r) => ({
      url: `${base}/chambres/${r.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  const staticPages: { path: string; priority: number; freq: "weekly" | "monthly" }[] = [
    { path: "/", priority: 1, freq: "weekly" },
    { path: "/chambres", priority: 0.8, freq: "monthly" },
    { path: "/dortoir", priority: 0.8, freq: "monthly" },
    { path: "/tarifs", priority: 0.7, freq: "monthly" },
    { path: "/reservation", priority: 0.9, freq: "monthly" },
    { path: "/contact", priority: 0.6, freq: "monthly" },
  ];

  return [
    ...staticPages.map((p) => ({
      url: `${base}${p.path}`,
      lastModified: now,
      changeFrequency: p.freq,
      priority: p.priority,
    })),
    ...roomUrls,
  ];
}
