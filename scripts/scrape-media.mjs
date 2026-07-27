// scrape-media.mjs
// Télécharge tous les médias du WordPress d'origine via l'API REST,
// catalogue légendes / textes alternatifs (utiles au SEO) et signale les fichiers suspects.
// Usage: node scripts/scrape-media.mjs
import { mkdir, writeFile } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import path from "node:path";

const API = "https://elizoziles.re/wp-json/wp/v2/media";
const OUT_DIR = path.resolve("source-content");
const MEDIA_DIR = path.join(OUT_DIR, "media");

const IMAGE_EXT = new Set(["jpg", "jpeg", "png", "gif", "webp", "avif", "svg"]);
// Extensions franchement dangereuses si présentes dans une médiathèque
const DANGEROUS_EXT =
  /\.(php|phtml|phar|pht|exe|sh|bat|cmd|com|scr|js|mjs|html?|xhtml|asp|aspx|jsp|jspx|cgi|pl|py|rb|war|jar|dll|htaccess)$/i;
const DOUBLE_EXT = /\.(jpe?g|png|gif|webp|avif|pdf)\.[a-z0-9]{1,6}$/i; // ex: photo.jpg.php
const SUSPICIOUS_NAME =
  /(shell|c99|r57|wso|b374k|webshell|backdoor|eval|base64_decode|cmd|passthru|payload|exploit|inject|wp-config|adminer)/i;

function stripHtml(s = "") {
  return s
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#8217;/g, "’")
    .replace(/&#8211;/g, "–")
    .replace(/&hellip;/g, "…")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchAllMedia() {
  const all = [];
  for (let page = 1; page <= 50; page++) {
    const url = `${API}?per_page=100&page=${page}&_fields=id,date,slug,mime_type,source_url,title,alt_text,caption,media_details`;
    const res = await fetch(url);
    if (res.status === 400 || res.status === 404) break; // WP renvoie 400 quand la page dépasse le total
    if (!res.ok) throw new Error(`API page ${page} -> HTTP ${res.status}`);
    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    console.log(`  page ${page}: ${batch.length} médias (total ${all.length})`);
    if (batch.length < 100) break;
  }
  return all;
}

async function download(url, dest) {
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  await pipeline(Readable.fromWeb(res.body), createWriteStream(dest));
}

function analyse(item, filename, bytesOnDisk) {
  const flags = [];
  const ext = (filename.split(".").pop() || "").toLowerCase();
  const mime = item.mime_type || "";
  const md = item.media_details || {};

  if (DANGEROUS_EXT.test(filename)) flags.push(`EXTENSION DANGEREUSE (.${ext})`);
  if (DOUBLE_EXT.test(filename)) flags.push("DOUBLE EXTENSION (nom trompeur)");
  if (SUSPICIOUS_NAME.test(filename)) flags.push("NOM SUSPECT (mot-clé de compromission)");
  if (mime && !mime.startsWith("image/") && mime !== "application/pdf")
    flags.push(`MIME inattendu (${mime})`);
  if (!IMAGE_EXT.has(ext) && ext !== "pdf") flags.push(`extension inhabituelle (.${ext})`);
  if (bytesOnDisk === 0) flags.push("FICHIER VIDE (0 octet)");
  if (mime.startsWith("image/") && mime !== "image/svg+xml") {
    if (!md.width || !md.height) flags.push("image sans dimensions (métadonnées absentes)");
  }
  if (mime === "image/svg+xml") flags.push("SVG (à revoir : peut contenir du script)");
  // Incohérence de taille : image qui pèse anormalement lourd
  if (bytesOnDisk > 15 * 1024 * 1024) flags.push(`très volumineux (${(bytesOnDisk / 1048576).toFixed(1)} Mo)`);

  return flags;
}

async function main() {
  await mkdir(MEDIA_DIR, { recursive: true });
  console.log("Récupération de la médiathèque WordPress…");
  const media = await fetchAllMedia();
  await writeFile(path.join(OUT_DIR, "media-raw.json"), JSON.stringify(media, null, 2));
  console.log(`\n${media.length} médias au total. Téléchargement…\n`);

  const catalog = [];
  const anomalies = [];
  let ok = 0,
    fail = 0;

  for (const item of media) {
    const src = item.source_url;
    let filename = decodeURIComponent(path.basename(new URL(src).pathname));
    // Sécurise le nom de fichier local
    const safe = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const dest = path.join(MEDIA_DIR, safe);
    let bytes = 0;
    let status = "ok";
    try {
      await download(src, dest);
      const { statSync } = await import("node:fs");
      bytes = statSync(dest).size;
      ok++;
    } catch (e) {
      status = `ÉCHEC: ${e.message}`;
      fail++;
    }
    const flags = analyse(item, filename, bytes);
    const md = item.media_details || {};
    const entry = {
      id: item.id,
      date: item.date,
      file: safe,
      original_url: src,
      mime: item.mime_type,
      width: md.width || null,
      height: md.height || null,
      bytes,
      title: stripHtml(item.title?.rendered),
      alt: stripHtml(item.alt_text),
      caption: stripHtml(item.caption?.rendered),
      status,
      flags,
    };
    catalog.push(entry);
    if (flags.length) anomalies.push(entry);
    const tag = flags.length ? ` ⚠ ${flags.join("; ")}` : "";
    console.log(`  [${status === "ok" ? "✓" : "✗"}] ${safe} (${(bytes / 1024).toFixed(0)} Ko)${tag}`);
  }

  await writeFile(path.join(OUT_DIR, "media-catalog.json"), JSON.stringify(catalog, null, 2));

  // Catalogue lisible
  let md = `# Catalogue des médias repris de elizoziles.re\n\n`;
  md += `Récupérés le ${new Date().toISOString().slice(0, 10)} via l'API WordPress. ${catalog.length} fichiers.\n\n`;
  md += `| # | Fichier | Type | Dimensions | Poids | Texte alternatif (alt) | Légende |\n`;
  md += `|---|---------|------|-----------|-------|------------------------|---------|\n`;
  for (const e of catalog) {
    md += `| ${e.id} | ${e.file} | ${e.mime} | ${e.width || "?"}×${e.height || "?"} | ${(e.bytes / 1024).toFixed(0)} Ko | ${e.alt || "—"} | ${e.caption || "—"} |\n`;
  }
  await writeFile(path.join(OUT_DIR, "media-catalog.md"), md);

  console.log(`\n=== RÉSUMÉ ===`);
  console.log(`Téléchargés: ${ok} / ${media.length} (échecs: ${fail})`);
  console.log(`Anomalies détectées: ${anomalies.length}`);
  if (anomalies.length) {
    console.log(`\n--- FICHIERS À SIGNALER ---`);
    for (const a of anomalies) console.log(`  • ${a.file} (id ${a.id}) → ${a.flags.join("; ")}`);
  }
  // Écrit un résumé d'anomalies exploitable pour QUESTIONS.md
  await writeFile(
    path.join(OUT_DIR, "media-anomalies.json"),
    JSON.stringify({ count: anomalies.length, items: anomalies }, null, 2)
  );
}

main().catch((e) => {
  console.error("ERREUR:", e);
  process.exit(1);
});
