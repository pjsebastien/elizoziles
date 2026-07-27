# Questions & hypothèses : à revoir

Ce fichier liste ce que j'ai supposé, corrigé ou pour quoi j'ai besoin de ta validation.
Rien ici n'est bloquant : j'ai pris des décisions raisonnables pour avancer.

---

## 1. Audit contenu : ce que j'avais inventé (maintenant corrigé)

Suite à ton retour, j'ai repris tout le contenu et retiré les inventions :

| Avant (inventé/faux) | Après (corrigé, sourcé) |
|---|---|
| Noms « Flamboyant / Frangipanier / Vanille / Canne » | Noms réels : **Chambre double avec balcon, Chambre double, Chambre lits jumeaux, Chambre simple, Dortoir mixte** |
| « les pieds dans l'océan » | « **dans les hauteurs de Saint-Leu**, vue océan » |
| Section « Autour » avec Kélonia / parapente / surf / volcan (non sourcés) | **Faits réels** : arrêt de bus à côté, commerces à deux pas (Super U, primeur, snack), lagon à 10 min, « les bons plans d'Elise » |
| Descriptions de chambres enjolivées | Descriptions fidèles au site d'origine |
| Tirets cadratins un peu partout | **Supprimés partout** (remplacés par virgules / deux-points) |

**Sources utilisées** : le contenu réel de l'ancien site (chambres, tarifs, services) + les avis Google/Tripadvisor que tu m'as transmis (arrêt de bus, commerces, jardin avec fruits de la passion, sorties bivouac, soirées jeux, Elise qui connaît l'île…).

---

## 2. Point à valider en priorité : « Le mot d'Elise »

Le texte de présentation d'Elise sur l'accueil est **rédigé par moi**, à partir de ce que disent les avis (généreuse, connaît l'île, sorties bivouac, repas partagés). Il est **fidèle mais ce ne sont pas ses mots**.
➡️ **Idéalement, Elise le réécrit dans sa propre voix** depuis le back-office (rubrique Contenu). Dis-moi si tu veux que je le formule autrement.

---

## 3. Avis clients

- J'ai intégré **9 avis récents réels** (Google + Tripadvisor) + les notes globales (**Google 4,8 / 33 avis**, **Tripadvisor 4,5 / 97 avis**).
- Les longs avis ont été **raccourcis fidèlement** (extraits, sans déformer le sens).
- Tu pourras **ajouter / modifier / masquer les avis et changer les notes depuis le back-office** (rubrique Avis, en cours de construction).
- ⚠️ À confirmer : est-ce OK d'afficher ces avis nominatifs sur le site ? (c'est courant, ce sont vos avis publics, mais je préfère te le signaler.)

---

## 4. Le champ « E-mail » dans le formulaire de réservation

Ta liste de champs « exacts » ne mentionnait pas l'e-mail. **Je l'ai ajouté (obligatoire)** car il est indispensable pour envoyer au client l'accusé de réception et la confirmation demandés. L'ancien formulaire le demandait d'ailleurs aussi.

---

## 5. Hypothèses prises (valeurs par défaut raisonnables)

| Sujet | Hypothèse | Modifiable ? |
|---|---|---|
| Capacité du dortoir | **6 lits** | Oui, back-office (Chambres) |
| Heures d'arrivée / départ | Arrivée **15 h**, départ **11 h** | Oui, back-office (Paramètres) |
| Coordonnées GPS (schema.org) | Approximatives (hauteurs de Saint-Leu) | À affiner si tu as le point exact |
| Réseaux sociaux (Facebook / Instagram) | **Laissés vides** (je n'avais pas les URL exactes) | À renseigner (Paramètres) |
| Distance depuis l'aéroport | **Retirée** (non sourcée) | — |
| Blog / actualités | **Non repris** : l'ancien blog était vide (« No post found ») | Dis-moi si tu veux un blog |

---

## 6. E-mails (Resend) : action nécessaire avant la mise en ligne

- La clé Resend fonctionne, mais **tant que le domaine `elizoziles.re` n'est pas vérifié dans Resend**, les vrais e-mails ne partent QUE vers `elizoziles@protonmail.com` (l'adresse du compte Resend).
- ➡️ Au déploiement, il faudra **vérifier le domaine** (gratuit, ajout de quelques lignes DNS) pour que les clients et toi receviez bien les e-mails. Guidé dans le README.
- En attendant, en développement, les e-mails sont écrits dans un dossier local `.emails/` (aucun envoi réel) pour pouvoir tout tester.

---

## 7. Adresse e-mail de notification (IMPORTANT pour Elise)

- Par défaut, les notifications de réservation/contact arrivent sur **ton adresse** (`souslesetoiles974@gmail.com`) pour les tests.
- **La toute première chose qu'Elise devra faire** en prenant le site en main : aller dans **Paramètres** et mettre **sa propre adresse**. C'est mis en avant dans le mode d'emploi.

---

## 8. Médias / sécurité (vérification de surface)

- Les **53 médias** de l'ancien site ont été téléchargés via l'API WordPress : **aucun fichier suspect** (extension, nom, taille) détecté.
- ⚠️ Rappel : ceci ne liste que les médias enregistrés dans WordPress. Un fichier malveillant déposé directement sur le serveur OVH (le site a déjà été piraté) **ne remonterait pas ici**. Ce n'est donc pas un audit de sécurité complet du dossier `uploads`, juste une vérification de surface.
- 18 photos ont été **sélectionnées, recadrées par usage et mises sur Cloudinary** (le reste des originaux est conservé dans `source-content/media/`).

---

## 9. Design : noms de rooms → URLs

Les pages chambres ont désormais des adresses propres :
`/chambres/chambre-balcon`, `/chambres/chambre-double`, `/chambres/chambre-lits-jumeaux`, `/chambres/chambre-simple`, et `/dortoir`.

---

## 10. Audits (sécurité, SEO, bugs) : faits et corrigés

Trois audits complets ont été menés, puis les vrais problèmes corrigés et **revérifiés** (build, tests unitaires 10/10, tests d'intégration API+base 14/14, tests end-to-end navigateur 2/2).

**Sécurité — corrigé :** échec au démarrage en prod si `AUTH_SECRET` absent (plus de repli codé en dur) + vérification du rôle dans le jeton ; comparaison du mot de passe sans fuite de longueur ; délai anti-force-brute au login ; upload photo limité en taille (12 Mo) et au type image ; échappement renforcé (e-mails, données structurées) ; `rel="noopener"`. *Déjà bon avant l'audit : toutes les actions admin protégées, aucune injection SQL, cookies corrects.*

**Bugs — corrigés :** ⚠️ le plus important — **la disponibilité est désormais revérifiée au moment d'accepter une demande** (avant, accepter deux demandes sur les mêmes dates pouvait surréserver) ; réutiliser une photo de la bibliothèque sur un emplacement unique ne crée plus de doublon ; rejet des dates impossibles/passées côté serveur ; tableau de dispo qui n'affiche plus « libre » à tort au-delà de 92 jours ; date « Reçue le » à l'heure de La Réunion ; honeypot contact qui ne bloque plus un vrai visiteur ; pas d'e-mail envoyé si la réservation n'a pas d'adresse.

**SEO — amélioré :** image de partage (Open Graph + Twitter Card), `preconnect` Cloudinary (vitesse), données structurées FAQ + fil d'Ariane, descriptions raccourcies, hero rendu immédiatement (LCP), pages légales retirées du sitemap, page 404 personnalisée, apple-icon.

### Recommandations (non bloquantes, pour plus tard)
- **Anti-spam renforcé** : pour l'instant, honeypot uniquement sur les formulaires publics. Si du spam apparaît, ajouter un **CAPTCHA gratuit (Cloudflare Turnstile)** ou une limite par IP (nécessite un petit service type Upstash). Pas nécessaire au lancement.
- **Images de partage par page** : l'image Open Graph est commune à tout le site (le hero). On pourrait en faire une par page/chambre plus tard.

---

## 11. Rappels IMPORTANTS pour le déploiement (dans le README aussi)
1. Sur Vercel, définir **`NEXT_PUBLIC_SITE_URL`** = l'URL finale **avant le build** (sinon les URLs SEO, le sitemap et l'image de partage pointent vers localhost).
2. Définir un **`AUTH_SECRET`** long et aléatoire (le site refuse désormais de fonctionner en prod sans lui, par sécurité).
3. **Vérifier le domaine `elizoziles.re` dans Resend** pour que les e-mails partent bien aux clients (sinon ils ne partent qu'à l'adresse du compte Resend).
