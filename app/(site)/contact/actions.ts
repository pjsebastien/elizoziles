"use server";

import { getDb, contactMessages } from "@/lib/db";
import { getSettings } from "@/lib/data";
import { contactSchema } from "@/lib/validation";
import { sendEmail, parseRecipients, hostInfoFromSettings, emailContactToOwner } from "@/lib/email";

export type ContactState = { status: "idle" | "success" | "error"; message?: string };

export async function submitContact(
  _prev: ContactState,
  formData: FormData
): Promise<ContactState> {
  // Anti-robots : champ piège rempli => on renvoie un faux succès (silencieux).
  if ((formData.get("website") as string)?.length) return { status: "success" };
  // Piège temporel : un envoi en moins de 1,5 s = robot.
  const ts = Number(formData.get("ts"));
  if (ts && Date.now() - ts < 1500) return { status: "success" };

  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message || "Formulaire incomplet." };
  }

  const { name, email, message } = parsed.data;

  // Anti-spam : un message bourré de liens = spam (silencieux).
  if ((message.match(/https?:\/\//gi) || []).length >= 4) return { status: "success" };

  // 1) On enregistre TOUJOURS le message (filet de sécurité, jamais perdu).
  try {
    await getDb().insert(contactMessages).values({ name, email, message });
  } catch {
    /* si l'enregistrement échoue, on tente quand même l'e-mail ci-dessous */
  }

  // 2) On envoie l'e-mail à Elise (au mieux).
  try {
    const settings = await getSettings();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const host = hostInfoFromSettings(settings, siteUrl);
    const to = parseRecipients(settings.notification_email || process.env.DEFAULT_NOTIFICATION_EMAIL || "");
    if (to.length) {
      const mail = emailContactToOwner({ name, email, message }, host);
      await sendEmail({ to, subject: mail.subject, html: mail.html, text: mail.text, replyTo: email });
    }
  } catch {
    /* le message reste enregistré même si l'e-mail échoue */
  }

  return { status: "success" };
}
