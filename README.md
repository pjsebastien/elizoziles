# Éliz'O Z'Îles — site + réservation + back-office

Site de l'auberge de jeunesse **Éliz'O Z'Îles** (Piton Saint-Leu, La Réunion) :
site vitrine, système de demande de réservation avec disponibilité en temps réel, et
back-office simple pour la gérante (mobile d'abord).

Construit avec **Next.js 15**, **Neon (PostgreSQL)**, **Cloudinary** (photos), **Resend** (e-mails).
Hébergement cible : **Vercel** (gratuit).

---

## 1. Lancer le projet en local

Prérequis : Node.js 20+.

```bash
npm install
npm run dev
```

Le site est sur http://localhost:3000 (ou 3002 si le 3000 est déjà pris).
Back-office : http://localhost:3000/admin (mot de passe : voir `ADMIN_PASSWORD` dans `.env.local`).

### Scripts utiles

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm test` | Tests de la logique de disponibilité |
| `npm run db:migrate` | Crée/actualise les tables sur la base |
| `npm run db:seed` | Remplit la base (contenu initial). `-- --force` pour écraser. |
| `npm run cloudinary:upload` | (Ré)envoie les photos de départ sur Cloudinary |

---

## 2. Les comptes / clés nécessaires

Toutes les clés vont dans un fichier **`.env.local`** à la racine (jamais commité).
Un modèle est fourni dans `.env.example`.

### a) Cloudinary (photos) — déjà créé
1. Aller sur https://cloudinary.com, se connecter.
2. Page **Dashboard** → encadré « Product Environment Credentials ».
3. Copier **Cloud name**, **API Key**, **API Secret** dans `.env.local` :
   `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

### b) Neon (base de données) — déjà créé
1. Aller sur https://neon.tech, ouvrir le projet.
2. Bouton **Connect** → copier la **Connection string** (`postgresql://…`).
3. La coller dans `DATABASE_URL` (utiliser l'hôte **pooler** pour Vercel).

### c) Resend (e-mails) — déjà créé
1. Aller sur https://resend.com → menu **API Keys** → **Create API Key**.
2. Copier la clé (`re_…`) dans `RESEND_API_KEY`.
3. ⚠️ **Important** : tant qu'un domaine n'est pas vérifié, Resend n'envoie qu'à l'adresse
   du compte Resend. Pour envoyer aux clients, il faut **vérifier le domaine** (étape 4 ci-dessous).

---

## 3. Variables d'environnement

| Variable | Rôle |
|---|---|
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Photos |
| `DATABASE_URL` | Base Neon (hôte pooler, pour le site) |
| `DATABASE_URL_UNPOOLED` | Base Neon (hôte direct, pour les migrations) |
| `RESEND_API_KEY` | Envoi d'e-mails |
| `EMAIL_FROM` | Adresse d'expédition (ex. `Éliz'O Z'Îles <bonjour@elizoziles.re>` une fois le domaine vérifié) |
| `ADMIN_PASSWORD` | Mot de passe du back-office |
| `AUTH_SECRET` | Clé secrète de session (mettre une longue chaîne aléatoire en prod) |
| `DEFAULT_NOTIFICATION_EMAIL` | Adresse de notification par défaut (au 1er démarrage) |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site (ex. `https://elizoziles.re`) |

En **dev**, si `RESEND_API_KEY` est absent, les e-mails s'écrivent dans `.emails/` (aucun envoi réel).

---

## 4. Déploiement sur Vercel (à faire ensemble, à la fin)

Le projet est prêt à déployer, aucune configuration spéciale nécessaire.

1. **Mettre le code sur GitHub** (dépôt privé).
2. Sur https://vercel.com → **Add New… → Project** → importer le dépôt.
3. Dans **Environment Variables**, recopier toutes les variables du `.env.local`
   (mettre un `AUTH_SECRET` long et aléatoire, et `NEXT_PUBLIC_SITE_URL` = l'URL finale).
4. **Deploy**. Vercel détecte Next.js tout seul.

> La base Neon est déjà créée et remplie : rien à migrer au déploiement, le site s'y connecte directement.

### Vérifier le domaine dans Resend (pour que les e-mails partent aux clients)
1. Dans Resend → **Domains** → **Add Domain** → `elizoziles.re`.
2. Ajouter les enregistrements DNS indiqués (chez le gestionnaire du domaine).
3. Une fois vérifié, mettre `EMAIL_FROM` sur une adresse `@elizoziles.re`.
   Sans cette étape, seuls les e-mails vers l'adresse du compte Resend partent.

### Brancher le nom de domaine
Dans Vercel → **Settings → Domains** → ajouter `elizoziles.re` et suivre les instructions DNS.

---

## 5. Pour la gérante (Elise)

Tout se gère depuis **/admin**, sans toucher au code. Un **Mode d'emploi** est intégré
dans le menu du back-office. **Première chose à faire** : dans **Paramètres**, mettre la
bonne adresse e-mail de réception des demandes.

---

## 6. Structure du projet

```
app/            Pages (site public + /admin) et routes API
  (site)/       Site vitrine
  admin/        Back-office (protégé par mot de passe)
components/     Composants réutilisables (+ components/admin)
lib/            Logique métier (db, availability, email, cloudinary, auth, data)
scripts/        Scripts (scrape médias, seed, upload Cloudinary, migrations)
drizzle/        Migrations SQL générées
source-content/ Contenu et médias récupérés de l'ancien site (référence)
```

Voir `DECISIONS.md` (choix techniques) et `QUESTIONS.md` (hypothèses à valider).
