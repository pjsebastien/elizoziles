import {
  pgTable,
  serial,
  integer,
  text,
  boolean,
  date,
  timestamp,
  jsonb,
  index,
} from "drizzle-orm/pg-core";

/**
 * CHAMBRES & DORTOIR :unités réservables.
 * - Une chambre privée : bookingUnit = "room", capacity = 1 (réservée en entier).
 * - Le dortoir : bookingUnit = "bed", capacity = nombre de lits (défaut 6).
 * Elise modifie librement noms, descriptions, prix et capacité depuis le back-office.
 */
export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  kind: text("kind").notNull().default("chambre"), // "chambre" | "dortoir"
  bookingUnit: text("booking_unit").notNull().default("room"), // "room" | "bed"
  capacity: integer("capacity").notNull().default(1),
  maxGuests: integer("max_guests").notNull().default(2),
  shortDesc: text("short_desc").notNull().default(""),
  description: text("description").notNull().default(""),
  bedInfo: text("bed_info").notNull().default(""),
  view: text("view").notNull().default(""),
  priceNight1p: integer("price_night_1p").notNull().default(0),
  priceNight2p: integer("price_night_2p"),
  priceWeek1p: integer("price_week_1p"),
  priceWeek2p: integer("price_week_2p"),
  priceMonth1p: integer("price_month_1p"),
  priceMonth2p: integer("price_month_2p"),
  amenities: jsonb("amenities").$type<string[]>().notNull().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

/**
 * PHOTOS :toutes les images du site, gérées depuis le back-office.
 * publicId = identifiant Cloudinary (vide pour une image locale de départ).
 * alt = description saisie par Elise (sert au SEO / accessibilité).
 */
export const photos = pgTable("photos", {
  id: serial("id").primaryKey(),
  publicId: text("public_id").notNull().default(""),
  url: text("url").notNull(),
  alt: text("alt").notNull().default(""),
  category: text("category").notNull().default("gallery"), // hero | room | gallery | life | around | logo
  roomId: integer("room_id").references(() => rooms.id, { onDelete: "set null" }),
  width: integer("width"),
  height: integer("height"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * DEMANDES DE RÉSERVATION :jamais confirmées automatiquement.
 * Elise accepte / refuse depuis le back-office (déclenche l'e-mail au client).
 */
export const reservationRequests = pgTable(
  "reservation_requests",
  {
    id: serial("id").primaryKey(),
    roomId: integer("room_id").references(() => rooms.id, { onDelete: "set null" }),
    roomLabel: text("room_label").notNull().default(""),
    checkIn: date("check_in", { mode: "string" }).notNull(),
    checkOut: date("check_out", { mode: "string" }).notNull(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    adults: integer("adults").notNull().default(1),
    children: integer("children").notNull().default(0),
    specialRequest: text("special_request").notNull().default(""),
    status: text("status").notNull().default("pending"), // pending | accepted | refused | cancelled
    adminNote: text("admin_note").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("res_status_idx").on(t.status),
    index("res_room_dates_idx").on(t.roomId, t.checkIn, t.checkOut),
  ]
);

/**
 * BLOCAGES MANUELS :nuits rendues indisponibles (travaux, congés...).
 * roomId null = toute l'auberge. Dates = première et dernière NUIT bloquées (incluses).
 */
export const blockedPeriods = pgTable("blocked_periods", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").references(() => rooms.id, { onDelete: "cascade" }),
  startDate: date("start_date", { mode: "string" }).notNull(),
  endDate: date("end_date", { mode: "string" }).notNull(),
  reason: text("reason").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * CONTENU ÉDITABLE :textes du site modifiables sans toucher au code.
 * Regroupés par "groupName" dans le back-office, chacun avec un libellé clair.
 */
export const siteContent = pgTable("site_content", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
  type: text("type").notNull().default("text"), // text | richtext | json
  label: text("label").notNull().default(""),
  groupName: text("group_name").notNull().default("Général"),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

/** FAQ :questions/réponses ajoutables et réordonnables. */
export const faq = pgTable("faq", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

/** MESSAGES DE CONTACT :persistés (filet de sécurité) en plus de l'e-mail. */
export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** AVIS clients (Google / Tripadvisor), sélection affichée sur le site. */
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  author: text("author").notNull(),
  text: text("text").notNull(),
  rating: integer("rating").notNull().default(5),
  source: text("source").notNull().default("google"),
  relativeDate: text("relative_date").notNull().default(""),
  stayType: text("stay_type").notNull().default(""),
  featured: boolean("featured").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

/** RÉGLAGES : e-mail de notification, coordonnées, réseaux sociaux, etc. */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

/** REMARQUES : carnet de notes / soucis à suivre depuis le back-office. */
export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  text: text("text").notNull(),
  done: boolean("done").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Room = typeof rooms.$inferSelect;
export type Note = typeof notes.$inferSelect;
export type NewRoom = typeof rooms.$inferInsert;
export type Photo = typeof photos.$inferSelect;
export type ReservationRequest = typeof reservationRequests.$inferSelect;
export type NewReservationRequest = typeof reservationRequests.$inferInsert;
export type BlockedPeriod = typeof blockedPeriods.$inferSelect;
export type SiteContent = typeof siteContent.$inferSelect;
export type Faq = typeof faq.$inferSelect;
export type Setting = typeof settings.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type Review = typeof reviews.$inferSelect;
