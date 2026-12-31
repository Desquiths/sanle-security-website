# SANLE SECURITY — Site Web Officiel (Projet Indépendant)

Projet web autonome dédié à la présentation, la vente de licences et le téléchargement des installateurs officiels **SANLE SECURITY (`ADVANCE CYBER DEFENSE`)**.

## Démarrage rapide

```bash
npm install
npm run dev
```

Le site est servi par défaut sur `http://localhost:3000`.

## Compilation production

```bash
npm run build
npm start
```

`npm run build` compile le frontend React/Vite dans `dist/` puis le serveur Express en `server.js`.
`npm start` exécute `node server.js`. Avec `NODE_ENV=production` (défini par `render.yaml` sur Render ; en local : `NODE_ENV=production npm start`), il sert `dist/` et les routes `/api/*` ; sans `NODE_ENV`, il démarre Vite en mode développement.

## Téléchargements

Les installateurs placés dans `public/downloads/` sont copiés dans `dist/downloads/` au build et servis par le site lui-même (URL `/downloads/<fichier>`).

**Exécutable Windows (`SanleSecuritySetup-2.4.2-x64.exe`, 141 231 140 octets) :** il dépasse la limite GitHub de 100 Mo par fichier et est donc exclu du dépôt (`.gitignore` : `public/downloads/*.exe`). Il est publié en **pièce jointe de la Release GitHub `v2.4.2`** :

```
https://github.com/<compte>/sanle-security-website/releases/download/v2.4.2/SanleSecuritySetup-2.4.2-x64.exe
```

Cette URL est injectée au build par `VITE_WINDOWS_DOWNLOAD_URL` (définie dans `render.yaml`) : le bouton Windows de la carte d'accueil et du pied de page pointe directement sur la Release. En local, si la variable est vide, le lien reste `/downloads/SanleSecuritySetup-2.4.2-x64.exe` (fichier présent dans `public/downloads/`).

Autres options d'hébergement pour l'exe : `VITE_DOWNLOADS_BASE_URL` (miroir externe complet, liens `https://cdn.exemple.tld/downloads/<fichier>`) ou un stockage objet (Cloudflare R2, S3...). Le dépôt public est nécessaire pour que la pièce jointe de Release soit téléchargeable sans authentification.

## Prix et moyens de paiement (FCFA)

Tous les montants du site sont affichés en **FCFA (XOF)**. La grille tarifaire est définie à un seul endroit, `src/pricing.ts`, partagé entre le site et le serveur ; le serveur recalcule toujours le montant débité à partir de la formule choisie (le montant envoyé par le navigateur n'est jamais utilisé).

| Formule | Particuliers (base 3 appareils / an) | Entreprises (base 15 postes / an) |
| --- | ---: | ---: |
| Antivirus Plus / Business Core | 15 500 FCFA | 26 500 FCFA |
| Total Cyber Defense / Gravity Cyber Suite | 29 500 FCFA | 39 500 FCFA |
| Enterprise Ultimate | 52 500 FCFA | 59 500 FCFA |

Les multiplicateurs par nombre d'appareils (1 / 3 / 5 / 10) ou de postes (5 / 15 / 50 / 100) et les remises de durée (−20 % sur 2 ans, −35 % sur 3 ans) sont ceux du site ; le total est arrondi au multiple de 5 FCFA. `SANLE_PRICE_OVERRIDE_XOF` (optionnel, test uniquement) force un montant unique pour toutes les commandes.

Dans la fenêtre « Commande de Licence SANLE », le client choisit son moyen de paiement :

| Moyen | Prestataire | Intégration |
| --- | --- | --- |
| **Wave** | Wave Business — Checkout API | Session `POST /v1/checkout/sessions` → `wave_launch_url` ouvert dans le navigateur (lien universel → application Wave sur mobile) |
| **Orange Money** | Hub2 — Payment Links | Lien `POST /payment-links` (`paymentMethods: ["mobile_money"]`, `providers: ["orange"]`, `country: CI`) |
| **Carte Visa / Mastercard** (carte Wave, Djamo, Visa, Mastercard) | Hub2 — Payment Links | Lien `POST /payment-links` (`paymentMethods: ["credit_card"]`, sans `providers`) |

> « Jamo » est interprété comme **Djamo**, la néobanque ivoirienne qui émet des cartes Visa : ces cartes sont acceptées via le paiement par carte (comme les cartes Wave, Visa et Mastercard).

### Parcours de paiement

1. Le client choisit sa formule (durée, appareils/postes), saisit son nom, son e-mail et son moyen de paiement ; `POST /api/licenses/checkout` crée une commande en attente (`data/orders.json`) et, en mode réel, la session de paiement du prestataire.
2. Le navigateur ouvre la page de paiement : application Wave (mobile) ou page Wave (ordinateur), page Hub2 pour Orange Money et la carte.
3. La clé de licence `SANLE-<TIER>-XXXX-XXXX-XXXX` n'est émise qu'après confirmation du paiement :
   - **Wave** : webhook signé `POST /api/payments/wave/webhook` (`checkout.session.completed`, en-tête `Wave-Signature` = HMAC-SHA256 de `<t><corps brut>` avec `WAVE_WEBHOOK_SECRET`) et, à défaut, vérification serveur `GET /v1/checkout/sessions/{id}` (interrogée toutes les 2,5 s par la fenêtre).
   - **Hub2** : webhook signé `POST /api/payments/hub2/webhook` (`payment_links.paid`, `payment_links.completed`, `payment_links.expired`, `payment_links.closed`, en-tête `Hub2-Signature-V2` = HMAC-SHA256 de `<t>.<corps brut>` avec `HUB2_WEBHOOK_SECRET`). Le serveur **revérifie toujours** le lien auprès de Hub2 (`GET /payment-links/{id}`) avant d'émettre la clé, et contrôle le montant, la devise et la tentative réussie. Repli par interrogation toutes les 2,5 s (`GET /api/payments/status?order=...`).
4. La fenêtre affiche la clé. Au retour du prestataire, le client arrive sur `/?payment=success&order=...` (ou `?payment=error&order=...`) et la fenêtre se rouvre automatiquement sur sa clé ou sur l'attente.

### Modes de paiement (par moyen)

Chaque moyen est **live** si ses clés sont présentes, sinon **démo** (paiement simulé, aucun débit) en développement ou avec `SANLE_PAYMENT_DEMO=1`, sinon **indisponible** en production (aucune clé distribuée gratuitement).

| Moyen | Clés requises pour le mode live |
| --- | --- |
| Wave | `WAVE_API_KEY` (+ `WAVE_SIGNING_SECRET` si la signature des requêtes est activée sur la clé) |
| Orange Money, Carte | `HUB2_API_KEY` et `HUB2_MERCHANT_ID` (+ `HUB2_ENVIRONMENT=live` pour les paiements réels) |

Configuration Wave Business : clé API, webhook `https://<domaine>/api/payments/wave/webhook` (`checkout.session.completed`, `checkout.session.payment_failed`) → `WAVE_WEBHOOK_SECRET`.

Configuration Hub2 : clés marchand (`ApiKey`, `MerchantId`), webhook `https://<domaine>/api/payments/hub2/webhook` (événements `payment_links.*`) → `HUB2_WEBHOOK_SECRET`, paiement par carte activé sur le compte marchand (sinon la création du lien carte renvoie un message clair invitant à choisir Wave ou Orange Money). Le pays et le fournisseur Orange Money se règlent via `HUB2_COUNTRY` (défaut `CI`) et `HUB2_ORANGE_PROVIDERS` (défaut `orange`).

`PUBLIC_BASE_URL` (ou `RENDER_EXTERNAL_URL` sur Render) doit être une URL `https://` publique : elle sert d'`successUrl` / `failureUrl`.

Routes serveur : `GET /api/payments/config`, `POST /api/licenses/checkout` (corps : `method`, `tier`, `audience`, `devices`, `durationYears`, `fullName`, `email`), `GET /api/payments/status?order=`, `POST /api/payments/wave/webhook`, `POST /api/payments/hub2/webhook`, `POST /api/payments/demo-confirm` (démo uniquement).

## Variables d'environnement

Copiez `.env.example` vers `.env` si besoin.

- `VITE_DOWNLOADS_BASE_URL` : base d'hébergement externe des installateurs (sans slash final). Vide = servis par ce site (`/downloads/*`). Figée dans le bundle **au moment du build**.
- `VITE_WINDOWS_DOWNLOAD_URL` : URL publique de l'exe Windows (pièce jointe de Release GitHub). Remplace le lien `/downloads/SanleSecuritySetup-2.4.2-x64.exe`. Figée au build.
- `VITE_ANTIVIRUS_SERVER_URL` : URL du serveur SANLE amont (console antivirus, émission de licence `POST /api/licenses/checkout` après paiement confirmé). Figée au build pour le bouton console, lue à l'exécution par `server.ts` pour l'émission de licence. Sans elle, le bouton console pointe vers l'ancienne URL Cloud Run de développement.
- Paiement : `WAVE_API_KEY`, `WAVE_SIGNING_SECRET`, `WAVE_WEBHOOK_SECRET`, `WAVE_API_BASE_URL`, `HUB2_API_KEY`, `HUB2_MERCHANT_ID`, `HUB2_ENVIRONMENT` (`sandbox` par défaut, `live` pour les paiements réels), `HUB2_WEBHOOK_SECRET`, `HUB2_COUNTRY` (`CI`), `HUB2_ORANGE_PROVIDERS` (`orange`), `HUB2_API_BASE_URL`, `PUBLIC_BASE_URL`, `SANLE_PAYMENT_DEMO`, `SANLE_PRICE_OVERRIDE_XOF`, `SANLE_DATA_DIR` : voir `.env.example` et la section « Prix et moyens de paiement ».
- `PORT` : port d'écoute (Render l'injecte automatiquement, défaut `3000`).
- `BIND_HOST` : interface d'écoute (défaut `0.0.0.0`).

## Déploiement sur Render (via GitHub)

Le dossier contient un Blueprint `render.yaml` prêt à l'emploi.

1. Pousser **le contenu de ce dossier** comme racine d'un dépôt GitHub (le dépôt ne doit pas contenir `node_modules/`, `dist/` ni `server.js` : ils sont ignorés par `.gitignore`).
2. Dans Render : **New → Blueprint**, sélectionner le dépôt, valider `render.yaml`.
3. Renseigner `VITE_DOWNLOADS_BASE_URL` uniquement si les installateurs sont hébergés ailleurs (voir « Téléchargements » ci-dessus) ; sinon laisser vide. Pour encaisser réellement : `WAVE_API_KEY` + `WAVE_WEBHOOK_SECRET` (+ `WAVE_SIGNING_SECRET` si activé) pour Wave ; `HUB2_API_KEY` + `HUB2_MERCHANT_ID` + `HUB2_WEBHOOK_SECRET` + `HUB2_ENVIRONMENT=live` pour Orange Money et la carte. `VITE_ANTIVIRUS_SERVER_URL` est optionnelle (console antivirus / émission de licence). Un moyen sans clés reste « indisponible » en production ; aucun montant n'est débité et aucune clé n'est émise en démo.
4. Render exécute `npm ci && npm run build` puis `npm start`, avec `NODE_ENV=production` et Node `24.24.0` (`.node-version` / `engines`). Le health check est `GET /api/health`.

Paramétrage manuel équivalent (Web Service Node) :

- Build Command : `npm ci && npm run build`
- Start Command : `npm start`
- Health Check Path : `/api/health`
- Variables : `NODE_ENV=production`, `NODE_VERSION=24.24.0`, `VITE_DOWNLOADS_BASE_URL=` (vide ou URL externe), `VITE_WINDOWS_DOWNLOAD_URL=` (URL de la Release pour l'exe), `VITE_ANTIVIRUS_SERVER_URL=` (optionnelle), `WAVE_API_KEY=`, `WAVE_SIGNING_SECRET=`, `WAVE_WEBHOOK_SECRET=`, `HUB2_API_KEY=`, `HUB2_MERCHANT_ID=`, `HUB2_ENVIRONMENT=sandbox` (ou `live`), `HUB2_WEBHOOK_SECRET=`, `HUB2_COUNTRY=CI`, `HUB2_ORANGE_PROVIDERS=orange`

### Points d'attention

- Le plan gratuit Render met le service en veille après une période d'inactivité (premier réveil lent) et le disque est éphémère : les commandes en attente (`data/orders.json`) sont perdues à chaque redéploiement/redémarrage. Un paiement déjà confirmé par webhook avant la remise à zéro n'est pas perdu (la clé a été émise), mais une commande en attente ne pourra plus être suivie : le client doit relancer la commande. Pour un usage intensif, ajouter un disque persistant Render (`SANLE_DATA_DIR`).
- La clé de licence est émise par `issueLicenseKey` : relais vers `VITE_ANTIVIRUS_SERVER_URL` s'il est défini et joignable, sinon clé locale `SANLE-<TIER>-...`. Le paiement est vérifié (montant, devise, statut, et tentative réussie pour Hub2) dans tous les cas.
- Les modes réels (Wave live, Hub2 live) n'ont pas pu être testés contre les API de production : seuls le mode démo et des API Wave/Hub2 simulées ont été validés (webhooks signés, repli par interrogation, refus des montants falsifiés).
- `VITE_ANTIVIRUS_SERVER_URL` est figée dans le bundle au build : après modification, relancer un déploiement (pas seulement un redémarrage).
