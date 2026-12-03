# Mise en ligne : Upstash puis Vercel (une seule fois, par la personne qui a GitHub et le mot de passe)

Rien n'est déployé tant que ces étapes ne sont pas faites. Ordre important : **Upstash d'abord** (il fournit deux valeurs que Vercel demande).

## 0. Avant de commencer (5 min)

1. Ouvrir `src/features/legal/tiers.js` et remplacer les `null` de `EDITEUR` (équipe, responsable, contact) et `HEBERGEUR.adresse` (adresse postale relevée sur vercel.com, page « Legal »). Les lieux d'Open-Meteo et d'Upstash se remplissent après l'étape 1.
2. Commiter et pousser (`git push origin main`, ou via une branche si `main` est protégée).

## 1. Upstash (le compteur de pages vues)

1. upstash.com → **Sign up** (ou **Continue with GitHub**).
2. Console → **Redis** → **Create database**.
3. *Name* : `sillage-audience`. *Type* : **Regional**. *Region* : **une région européenne** (ex. `eu-west-1`, Irlande) : c'est elle que vous écrirez dans le registre. Plan **Free**.
4. **Create**. Sur la page de la base, onglet **REST API** (ou section « REST ») : copier **`UPSTASH_REDIS_REST_URL`** et **`UPSTASH_REDIS_REST_TOKEN`**. Le token est un secret : ne le collez ni dans le chat, ni dans le dépôt, ni dans un document partagé.
5. Noter la région choisie, puis la reporter dans `tiers.js` (champ `lieu` d'Upstash) et dans `docs/LIVRABLE_CONFORME.md`.

## 2. Vercel

1. vercel.com → **Sign Up / Log in** → **Continue with GitHub**.
2. **Add New…** → **Project** → *Import Git Repository* → choisir **`Raph197/sillage`**. Si absent : **Adjust GitHub App Permissions** et autoriser ce dépôt.
3. Écran de configuration : *Framework Preset* = **Vite** ; *Build Command* `npm run build` ; *Output Directory* `dist`. Ne pas toucher au reste.
4. Déplier **Environment Variables** et ajouter **deux** variables (Production et Preview) :
   - `UPSTASH_REDIS_REST_URL` = valeur copiée
   - `UPSTASH_REDIS_REST_TOKEN` = valeur copiée
5. **Deploy**. L'adresse `https://sillage-….vercel.app` s'affiche à la fin : c'est l'**URL du site** (à reporter dans `docs/LIVRABLE_CONFORME.md`).
6. Si un build échoue : ouvrir le déploiement → **Build Logs**, copier les 20 dernières lignes.

## 3. Vérifications à faire sur l'URL en ligne (dans cet ordre)

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Ouvrir `/surfrider`, puis **F5** | La page reste affichée (pas de 404) |
| 2 | Ouvrir `/api/forecast?spot=torche` | JSON avec `wave_height`, `wave_period`, `source: open-meteo` |
| 3 | Ouvrir `/api/forecast?spot=xx` | Erreur **400** `spot inconnu` |
| 4 | Ouvrir `/api/stats` | JSON `{ total, aujourdhui, parChemin }` (pas 503) |
| 5 | Ouvrir `/sonde`, attendre 2 s, ouvrir `/stats` | « Sonde » vaut au moins 1 : **c'est la visite témoin** |
| 6 | Recharger `/sonde` puis `/stats` | « Sonde » a augmenté de 1 |
| 7 | F12 → **Application** → **Cookies** | Vide |
| 8 | F12 → **Réseau**, parcourir toutes les pages | Seulement votre domaine (+ rien d'autre avant un clic de partage) |
| 9 | Accueil, bandeau Traversée | « Prêt pour le hors-ligne » après un rechargement |
| 10 | F12 → Réseau → **Hors connexion** (ou mode avion), recharger | Le site s'affiche, la Traversée se lance |
| 11 | Téléphone en 4G : parcourir session, sonde, traversée | Pas de défilement horizontal, tout lisible |

Si **4** renvoie 503 : variables mal saisies ou déploiement fait *avant* de les ajouter → *Settings* → *Environment Variables* → corriger → *Deployments* → **Redeploy**.
Si **2** échoue : copier l'erreur dans *Logs* (la seule inconnue technique est l'import JSON de `api/forecast.js`).

## 4. Ensuite

- Remplir `docs/LIVRABLE_CONFORME.md` (URL, régions, captures des points 7 et 8), exporter en PDF (≤ 4 pages).
- Chaque fusion dans `main` redéploie ; chaque branche a son adresse de prévisualisation.
- Ne **jamais** coller les clés Upstash dans le code : elles ne vivent que dans Vercel.
