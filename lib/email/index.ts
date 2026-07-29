import "server-only";
import { Resend } from "resend";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { HostInfo } from "./templates";

export * from "./templates";

export interface SendArgs {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export interface SendResult {
  ok: boolean;
  id?: string;
  error?: string;
  outbox?: boolean;
}

async function writeOutbox(args: SendArgs, from: string, note?: string) {
  // Aide au développement : écrit l'e-mail dans .emails/ pour inspection.
  // Sur Vercel (système de fichiers en lecture seule), on ignore silencieusement.
  try {
    const dir = path.resolve(".emails");
    await fs.mkdir(dir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const to = Array.isArray(args.to) ? args.to.join(",") : args.to;
    const file = path.join(dir, `${stamp}_${to.replace(/[^a-z0-9@._-]/gi, "_")}.html`);
    const header = `<!-- To: ${to} | From: ${from} | Subject: ${args.subject}${note ? " | Note: " + note : ""} -->\n`;
    await fs.writeFile(file, header + args.html, "utf8");
  } catch {
    /* ignore */
  }
}

/**
 * Envoie un e-mail. Si RESEND_API_KEY est absent, ou si Resend renvoie une erreur,
 * on retombe sur une "boîte d'envoi" locale (dev) :l'appelant n'est jamais bloqué.
 */
export async function sendEmail(args: SendArgs): Promise<SendResult> {
  const from = process.env.EMAIL_FROM || "Éliz'O Z'Îles <onboarding@resend.dev>";
  const key = process.env.RESEND_API_KEY;

  if (!key) {
    await writeOutbox(args, from, "pas de RESEND_API_KEY (mode local)");
    return { ok: true, outbox: true };
  }

  // Copie cachée optionnelle (surveillance) : EMAIL_BCC="a@x.com, b@y.com". Vide = désactivé.
  const bcc = parseRecipients(process.env.EMAIL_BCC || "");
  try {
    const resend = new Resend(key);
    const { data, error } = await resend.emails.send({
      from,
      to: Array.isArray(args.to) ? args.to : [args.to],
      bcc: bcc.length ? bcc : undefined,
      subject: args.subject,
      html: args.html,
      text: args.text,
      replyTo: args.replyTo,
    });
    if (error) {
      await writeOutbox(args, from, "erreur Resend: " + (error.message || String(error)));
      return { ok: false, error: error.message || String(error) };
    }
    return { ok: true, id: data?.id };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await writeOutbox(args, from, "exception: " + msg);
    return { ok: false, error: msg };
  }
}

/** Transforme "a@x.com, b@y.com ; c@z.com" en ["a@x.com","b@y.com","c@z.com"]. */
export function parseRecipients(value: string): string[] {
  return (value || "")
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Construit les infos de l'hôte à partir des réglages (table settings). */
export function hostInfoFromSettings(
  s: Record<string, string>,
  siteUrl: string
): HostInfo {
  return {
    addressStreet: s.address_street || "7 Chemin de Mazeau",
    addressPostal: s.address_postal || "97424",
    addressCity: s.address_city || "Piton Saint-Leu",
    addressRegion: s.address_region || "La Réunion",
    phoneMobile: s.phone_mobile || "06 93 00 69 02",
    phoneFixe: s.phone_fixe || "02 62 19 48 33",
    checkinTime: s.checkin_time || "15:00",
    checkoutTime: s.checkout_time || "11:00",
    siteUrl: siteUrl.replace(/\/$/, ""),
    emailPublic: s.contact_email_public || "elizoziles@gmail.com",
  };
}
