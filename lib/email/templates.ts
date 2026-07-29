import { formatDateFr, diffNights } from "../dates";

// Emails en HTML avec styles en ligne (compatibilité clients mail).
// Couleurs de la marque : Flamboyant #C43A22, Basalte #221C15, Kaz #FBF6EC, Lagon #12857A.

export interface ReqInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  roomLabel: string;
  specialRequest?: string;
}

export interface HostInfo {
  addressStreet: string;
  addressPostal: string;
  addressCity: string;
  addressRegion: string;
  phoneMobile: string;
  phoneFixe: string;
  checkinTime: string;
  checkoutTime: string;
  siteUrl: string;
  emailPublic: string;
}

function esc(s: string): string {
  return (s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wrap(title: string, bodyHtml: string, host: HostInfo): string {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1e7d6;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#221c15;">
<div style="max-width:560px;margin:0 auto;padding:24px 16px;">
  <div style="text-align:center;padding:8px 0 20px;">
    <span style="font-size:20px;font-weight:700;letter-spacing:.02em;color:#c43a22;">Éliz'O Z'Îles</span>
    <div style="font-size:12px;color:#6e5d46;letter-spacing:.12em;text-transform:uppercase;margin-top:2px;">Auberge de jeunesse · Piton Saint-Leu</div>
  </div>
  <div style="background:#fbf6ec;border:1px solid #e3d5be;border-radius:16px;padding:28px 24px;">
    <h1 style="margin:0 0 16px;font-size:22px;line-height:1.2;color:#221c15;">${esc(title)}</h1>
    ${bodyHtml}
  </div>
  <div style="text-align:center;color:#6e5d46;font-size:12px;padding:18px 8px 4px;line-height:1.6;">
    Éliz'O Z'Îles · ${esc(host.addressStreet)}, ${esc(host.addressPostal)} ${esc(host.addressCity)}, ${esc(host.addressRegion)}<br>
    ${esc(host.phoneMobile)} · <a href="${host.siteUrl}" style="color:#12857a;">${host.siteUrl.replace(/^https?:\/\//, "")}</a>
  </div>
</div></body></html>`;
}

function recapTable(req: ReqInfo): string {
  const nights = diffNights(req.checkIn, req.checkOut);
  const rows: [string, string][] = [
    ["Arrivée", formatDateFr(req.checkIn, true)],
    ["Départ", formatDateFr(req.checkOut, true)],
    ["Durée", `${nights} nuit${nights > 1 ? "s" : ""}`],
    ["Hébergement", req.roomLabel],
    ["Voyageurs", `${req.adults} adulte${req.adults > 1 ? "s" : ""}${req.children > 0 ? `, ${req.children} enfant${req.children > 1 ? "s" : ""}` : ""}`],
  ];
  return `<table style="width:100%;border-collapse:collapse;margin:8px 0 4px;">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:9px 0;border-bottom:1px solid #eaddc7;color:#6e5d46;font-size:14px;">${esc(k)}</td><td style="padding:9px 0;border-bottom:1px solid #eaddc7;text-align:right;font-weight:600;font-size:14px;">${esc(v)}</td></tr>`
    )
    .join("")}</table>`;
}

const P = 'style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#221c15;"';

/** Notification à Elise : nouvelle demande reçue. */
export function emailOwnerNewRequest(req: ReqInfo, host: HostInfo) {
  const body = `
    <p ${P}>Une nouvelle <strong>demande de réservation</strong> vient d'arriver.</p>
    ${recapTable(req)}
    <div style="margin:18px 0 6px;padding:14px 16px;background:#f1e7d6;border-radius:12px;">
      <div style="font-size:13px;color:#6e5d46;margin-bottom:8px;font-weight:600;">Coordonnées du client</div>
      <div style="font-size:15px;">${esc(req.firstName)} ${esc(req.lastName)}</div>
      <div style="font-size:15px;"><a href="mailto:${esc(req.email)}" style="color:#12857a;">${esc(req.email)}</a></div>
      <div style="font-size:15px;"><a href="tel:${esc(req.phone.replace(/\s/g, ""))}" style="color:#12857a;">${esc(req.phone)}</a></div>
      ${req.specialRequest ? `<div style="font-size:14px;margin-top:10px;color:#221c15;"><em>« ${esc(req.specialRequest)} »</em></div>` : ""}
    </div>
    <p style="text-align:center;margin:22px 0 6px;">
      <a href="${host.siteUrl}/admin" style="display:inline-block;background:#c43a22;color:#fff;text-decoration:none;font-weight:600;padding:13px 26px;border-radius:999px;">Voir la demande &amp; répondre</a>
    </p>
    <p style="font-size:13px;color:#6e5d46;text-align:center;margin:10px 0 0;">Rien n'est confirmé tant que vous n'avez pas accepté.</p>`;
  return {
    subject: `Nouvelle demande : ${req.firstName} ${req.lastName} (${req.roomLabel})`,
    html: wrap("Nouvelle demande de réservation", body, host),
    text: `Nouvelle demande de reservation.\n${req.firstName} ${req.lastName}\n${req.roomLabel}\nArrivee: ${req.checkIn} - Depart: ${req.checkOut}\n${req.adults} adulte(s), ${req.children} enfant(s)\nEmail: ${req.email}\nTel: ${req.phone}\n${req.specialRequest ? "Message: " + req.specialRequest + "\n" : ""}\nRepondez depuis le back-office : ${host.siteUrl}/admin`,
  };
}

/** Accusé de réception au client. */
export function emailGuestReceived(req: ReqInfo, host: HostInfo) {
  const body = `
    <p ${P}>Bonjour ${esc(req.firstName)},</p>
    <p ${P}>Merci pour votre demande&nbsp;! Nous l'avons bien reçue. <strong>Il ne s'agit pas encore d'une confirmation</strong>&nbsp;: Elise vérifie la disponibilité et vous recontacte très vite pour confirmer votre séjour.</p>
    ${recapTable(req)}
    <p ${P}>Une question d'ici là ? Répondez simplement à cet e-mail ou appelez le ${esc(host.phoneMobile)}.</p>
    <p ${P} >À très bientôt à Piton Saint-Leu&nbsp;!<br><span style="color:#6e5d46;">Elise, Éliz'O Z'Îles</span></p>`;
  return {
    subject: "Votre demande est bien reçue, Éliz'O Z'Îles",
    html: wrap("Demande bien reçue", body, host),
    text: `Bonjour ${req.firstName},\nMerci pour votre demande, nous l'avons bien recue. Ce n'est pas encore une confirmation : Elise vous recontacte tres vite.\nArrivee ${req.checkIn}, depart ${req.checkOut}, ${req.roomLabel}.\nA bientot ! Elise - Eliz'O Z'Iles - ${host.phoneMobile}`,
  };
}

/** Confirmation au client (demande acceptée). */
export function emailGuestAccepted(req: ReqInfo, host: HostInfo) {
  const body = `
    <p ${P}>Bonjour ${esc(req.firstName)},</p>
    <p ${P}>Bonne nouvelle&nbsp;: votre séjour à l'auberge <strong>est confirmé</strong>&nbsp;! On a hâte de vous accueillir.</p>
    ${recapTable(req)}
    <div style="margin:18px 0;padding:16px;background:#f1e7d6;border-radius:12px;">
      <div style="font-size:13px;color:#6e5d46;font-weight:600;margin-bottom:6px;">Adresse de l'auberge</div>
      <div style="font-size:15px;line-height:1.5;">${esc(host.addressStreet)}<br>${esc(host.addressPostal)} ${esc(host.addressCity)}, ${esc(host.addressRegion)}</div>
      <div style="font-size:14px;color:#6e5d46;margin-top:10px;">Arrivée à partir de ${esc(host.checkinTime)} · départ avant ${esc(host.checkoutTime)}</div>
    </div>
    <p ${P}>Le règlement se fait sur place. Pour toute question ou pour nous prévenir de votre heure d'arrivée, appelez le ${esc(host.phoneMobile)}.</p>
    <p ${P}>À très vite&nbsp;!<br><span style="color:#6e5d46;">Elise, Éliz'O Z'Îles</span></p>`;
  return {
    subject: "Votre séjour est confirmé, Éliz'O Z'Îles",
    html: wrap("Votre séjour est confirmé 🌺", body, host),
    text: `Bonjour ${req.firstName},\nVotre sejour est confirme !\nArrivee ${req.checkIn}, depart ${req.checkOut}, ${req.roomLabel}.\nAdresse : ${host.addressStreet}, ${host.addressPostal} ${host.addressCity}.\nArrivee a partir de ${host.checkinTime}, depart avant ${host.checkoutTime}. Reglement sur place.\nA tres vite ! Elise - ${host.phoneMobile}`,
  };
}

/** Refus poli au client. */
export function emailGuestRefused(req: ReqInfo, host: HostInfo, reason?: string) {
  const r = reason?.trim();
  const reasonHtml = r ? `<p ${P}>${esc(r)}</p>` : "";
  const reasonText = r ? `\n${r}` : "";
  const body = `
    <p ${P}>Bonjour ${esc(req.firstName)},</p>
    <p ${P}>Merci de l'intérêt que vous portez à notre auberge. Malheureusement, nous ne pouvons pas donner suite à votre demande pour les dates du <strong>${formatDateFr(req.checkIn)}</strong> au <strong>${formatDateFr(req.checkOut)}</strong> (${esc(req.roomLabel)}).</p>
    ${reasonHtml}
    <p ${P}>N'hésitez pas à retenter avec d'autres dates&nbsp;: ce sera avec plaisir de vous accueillir une prochaine fois. Vous pouvez aussi nous appeler au ${esc(host.phoneMobile)} pour trouver une solution.</p>
    <p ${P}>Bien à vous,<br><span style="color:#6e5d46;">Elise, Éliz'O Z'Îles</span></p>`;
  return {
    subject: "À propos de votre demande, Éliz'O Z'Îles",
    html: wrap("Votre demande de réservation", body, host),
    text: `Bonjour ${req.firstName},\nMerci de votre interet. Malheureusement nous ne pouvons pas donner suite a votre demande pour les dates du ${req.checkIn} au ${req.checkOut} (${req.roomLabel}).${reasonText}\nN'hesitez pas a retenter avec d'autres dates, ou a nous appeler au ${host.phoneMobile}.\nBien a vous, Elise - Eliz'O Z'Iles`,
  };
}

/** Message du formulaire de contact, envoyé à Elise. */
export function emailContactToOwner(
  msg: { name: string; email: string; message: string },
  host: HostInfo
) {
  const body = `
    <p ${P}>Nouveau message via le formulaire de contact du site&nbsp;:</p>
    <div style="margin:14px 0;padding:16px;background:#f1e7d6;border-radius:12px;">
      <div style="font-size:15px;"><strong>${esc(msg.name)}</strong></div>
      <div style="font-size:15px;"><a href="mailto:${esc(msg.email)}" style="color:#12857a;">${esc(msg.email)}</a></div>
      <div style="font-size:15px;margin-top:12px;white-space:pre-wrap;line-height:1.6;">${esc(msg.message)}</div>
    </div>
    <p style="font-size:13px;color:#6e5d46;">Répondez directement à cet e-mail pour recontacter la personne.</p>`;
  return {
    subject: `Message de ${msg.name} (site Éliz'O Z'Îles)`,
    html: wrap("Nouveau message de contact", body, host),
    text: `Nouveau message de contact.\nDe : ${msg.name} <${msg.email}>\n\n${msg.message}`,
  };
}
