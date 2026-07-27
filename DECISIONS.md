# Choix techniques : Éliz'O Z'Îles

Ce document explique les décisions prises et pourquoi, dans l'esprit du cahier des charges :
**fiable, simple à utiliser, hébergeable gratuitement sur Vercel, cliente non technique.**

---

## 1. Vue d'ensemble de la stack

| Besoin | Choix | Pourquoi |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript + Tailwind** | Excellent SEO et performances (Core Web Vitals) natifs, hébergement gratuit et optimal sur Vercel, un seul projet pour le site + le back-office. |
| Base de données | **Neon (PostgreSQL, gratuit)** | Postgres sérieux et fiable, offre gratuite suffisante, une simple chaîne de connexion, compatible serverless Vercel. |
| Accès base | **Drizzle ORM** | Léger, typé, migrations claires, adapté au serverless. |
| Photos | **Cloudinary (gratuit)** | Stockage permanent (le WordPress va être supprimé), optimisation et redimensionnement automatiques des images (bon pour la vitesse et le SEO). |
| E-mails | **Resend (gratuit)** | Envoi d'e-mails fiable et simple (le formulaire actuel buggait, c'était un point clé). |
| Hébergement | **Vercel (gratuit)** | Déploiement en un clic depuis Git, HTTPS, CDN mondial, aucun coût mensuel obligatoire. |

Trois comptes tiers gratuits seulement (Neon, Cloudinary, Resend) + Vercel. Tout est sur des offres gratuites, sans carte bancaire obligatoire.

---

## 2. Rendu et performances

- Les pages vitrine sont **pré-rendues (statiques)** puis régénérées à la demande quand le contenu change dans le back-office (`revalidatePath`). Résultat : pages ultra-rapides, mais toujours à jour.
- Les pages de **réservation et le back-office** sont **dynamiques** (données en temps réel : disponibilités, demandes).
- Les images passent par l'optimiseur Next.js + Cloudinary (formats modernes, tailles adaptées à l'écran).

## 3. Modèle de données et disponibilité

- Tables : `rooms`, `photos`, `reservation_requests`, `blocked_periods`, `site_content`, `faq`, `reviews`, `contact_messages`, `settings`.
- **Logique de disponibilité unifiée et testée** (10 tests unitaires) :
  - Chambre privée : réservée en entier (1 unité). Une demande acceptée qui chevauche = indisponible.
  - Dortoir : capacité en lits (défaut 6). Une demande consomme (adultes + enfants) lits ; on cumule par nuit.
  - Les nuits sont en intervalle demi-ouvert `[arrivée, départ)` : deux séjours qui s'enchaînent le même jour ne se chevauchent pas.
  - Un blocage manuel rend les nuits indisponibles.
- **Seules les demandes ACCEPTÉES bloquent les disponibilités.** Une demande en attente ne bloque rien.

## 4. Réservation sans paiement

- Le site crée une **demande** (jamais une confirmation automatique), conformément au besoin.
- Champ **e-mail ajouté** au formulaire (absent de la liste « exacte » mais indispensable pour envoyer les e-mails demandés au client). Voir `QUESTIONS.md`.
- La **demande est enregistrée en base d'abord**, puis les e-mails partent « au mieux ». Si un e-mail échoue, la demande reste visible dans le back-office : **la base de données est la source de vérité**, on ne perd jamais une demande.
- La disponibilité est **revérifiée côté serveur** au moment de l'envoi (anti double-réservation).

## 5. Formulaire de contact « du solide »

- Chaque message est **enregistré en base ET envoyé par e-mail**. Même si l'e-mail échoue, le message est conservé et visible dans le back-office. Un champ piège anti-robots limite le spam.

## 6. Back-office (cliente non technique, mobile d'abord)

- **Un seul mot de passe** (pas de comptes multiples à gérer) : suffisant pour une seule gérante, robuste, sans complexité inutile. Session sécurisée par cookie signé (JWT).
- **Pensé mobile en priorité** : gros boutons, navigation façon appli, **accepter/refuser une demande en un seul geste** depuis la liste (déclenche automatiquement le bon e-mail au client).
- Tout est modifiable sans code : textes, FAQ, photos, tarifs, chambres, avis, coordonnées, e-mail de notification.
- Une page **Mode d'emploi** intégrée, avec en premier l'étape « changer l'adresse de notification ».

## 7. Photos et recadrage

- **Outil de recadrage intégré** (react-easy-crop) : la cliente importe n'importe quelle photo, l'outil **impose visuellement le bon format** (zoom + déplacement dans un cadre fixe) avant validation. Elle ne peut pas déformer le design.
- Un champ **« description de la photo »** génère automatiquement le **texte alternatif (alt)** pour le SEO et l'accessibilité.

## 8. SEO

- `title` et `meta description` **différents et optimisés sur chaque page**, mots-clés locaux intégrés naturellement (pas de bourrage).
- **Données structurées** schema.org (`LodgingBusiness` + `Hostel`) : adresse, téléphone, tarifs, **note globale des avis** (rich snippets étoiles Google).
- **Sitemap.xml et robots.txt générés automatiquement**, un seul `H1` par page, structure de titres propre, `alt` sur toutes les images.
- URLs propres et lisibles (`/chambres/chambre-balcon`, `/dortoir`, `/tarifs`…).

## 9. Design

- Direction artistique **100 % Réunion / créole** : palette « Kaz » (ivoire, rouge Flamboyant pour les actions, turquoise Lagon pour les liens, vert Canne, or Frangipanier, noir Basalte), typographies **Fraunces + Hanken Grotesk**, motif signature **lambrequin** (dentelle de bois créole).
- Contenu **entièrement sourcé** (site d'origine + avis clients réels), aucune invention (voir `QUESTIONS.md`).
- **Aucun tiret cadratin** dans les textes (préférence client).

## 10. Sécurité et confidentialité

- **Aucun cookie de traçage** (ni analytics, ni publicité) : uniquement un cookie de session pour la connexion au back-office. Donc **pas besoin de bandeau cookies** (conforme et plus simple).
- Secrets (clés API, mot de passe) uniquement dans `.env.local` (jamais commité) et dans les variables d'environnement Vercel.
- Mentions légales mises à jour (hébergeur = Vercel), politique de confidentialité et de cookies conformes RGPD.

## 11. Décisions notables / arbitrages

- **TypeScript figé en 5.8** : l'environnement avait installé TypeScript 7 (préview du nouveau compilateur), incompatible avec la vérification de types de Next 15.
- **pglite abandonné** au profit de Neon en dev comme en prod : une seule base, parité parfaite, moins de complexité (décision prise une fois la base Neon fournie).
- **Alias `@/` résolu explicitement dans la config webpack** (le chemin du dossier contient un espace, ce qui perturbait la résolution par défaut).
- Priorité constante : **fiabilité et simplicité d'usage** plutôt que fonctionnalités superflues.
