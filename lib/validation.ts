import { z } from "zod";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isoRe = /^\d{4}-\d{2}-\d{2}$/;

export const reservationSchema = z.object({
  roomSlug: z.string().min(1, "Choisissez un hébergement."),
  checkIn: z.string().regex(isoRe, "Date d'arrivée invalide."),
  checkOut: z.string().regex(isoRe, "Date de départ invalide."),
  firstName: z.string().trim().min(1, "Indiquez votre prénom.").max(80),
  lastName: z.string().trim().min(1, "Indiquez votre nom.").max(80),
  email: z.string().trim().regex(emailRe, "Adresse e-mail invalide.").max(160),
  phone: z.string().trim().min(6, "Numéro de téléphone invalide.").max(40),
  adults: z.coerce.number().int().min(1, "Au moins 1 adulte.").max(12),
  children: z.coerce.number().int().min(0).max(12),
  specialRequest: z.string().trim().max(2000).optional().default(""),
});

export type ReservationInput = z.infer<typeof reservationSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Indiquez votre nom.").max(120),
  email: z.string().trim().regex(emailRe, "Adresse e-mail invalide.").max(160),
  message: z.string().trim().min(5, "Votre message est trop court.").max(4000),
});
// Le champ piège anti-robots "website" est testé manuellement dans l'action (avant le parse),
// pour ne jamais bloquer un vrai visiteur dont l'autofill remplirait ce champ caché.

export type ContactInput = z.infer<typeof contactSchema>;
