# Mise en ligne : état au 4 décembre 2026 et marche à suivre

**Le site est en ligne : https://sillage-mu-nine.vercel.app**

| Élément | État |
|---|---|
| Projet Vercel `sillage` (compte Hobby `kombo6`) | créé, branché sur `Raph197/sillage` |
| Déploiement | **automatique** : chaque push sur `main` redéploie en ~1 minute (état « Ready » vérifié sur le commit 26a4b90) |
| Upstash (compteur de pages vues) | base créée, `UPSTASH_REDIS_REST_URL` et `UPSTASH_REDIS_REST_TOKEN` posées dans Vercel (`/api/stats` répond) |
| `tiers.js` : équipe, responsable, contact, adresse de l'hébergeur | renseignés ; reste `HEBERGEUR.telephone` (`null`) et les `lieu` des partages (`null`) |

## Mettre à jour le site

1. `git push origin main` : Vercel construit et publie seul. Une branche ou une PR reçoit sa propre adresse de prévisualisation.
2. Suivre le déploiement : vercel.com → projet **sillage** → **Deployments**. Build en échec : ouvrir le déploiement → **Build Logs**.
3. Revenir en arrière : **Deployments** → un déploiement précédent → **Promote to Production** (ou **Rollback** sur la page du projet).
4. Aucune CLI Vercel n'est nécessaire (et aucune n'est installée sur le poste). Ne jamais coller les clés Upstash dans le code, le chat ou un document : elles ne vivent que dans Vercel (**Settings → Environment Variables**).

## Refaire la mise en place (nouveau compte ou nouveau projet)

Ordre important : Upstash d'abord, il fournit deux valeurs que Vercel demande.

1. **Upstash** : upstash.com → Redis → Create database, nom `sillage-audience`, type Regional, région européenne (ex. `eu-west-1`), plan Free. Onglet REST API : copier les deux valeurs. Reporter la région dans `tiers.js` (`lieu` d'Upstash) et `docs/LIVRABLE_CONFORME.md`.
2. **Vercel** : vercel.com → Add New → Project → importer `Raph197/sillage` (sinon *Adjust GitHub App Permissions*). Framework **Vite**, build `npm run build`, sortie `dist`.
3. Ajouter `UPSTASH_REDIS_REST_URL` et `UPSTASH_REDIS_REST_TOKEN` (Production et Preview), puis **Deploy**.
4. Variables ajoutées après le premier déploiement : Settings → Environment Variables → corriger → Deployments → **Redeploy** (sinon `/api/stats` renvoie 503).

## Vérifications sur l'URL en ligne (dans cet ordre)

Faites par l'équipe sur `https://sillage-mu-nine.vercel.app`. Vérifié le 4/12 par script : lignes 2, 3, 4 et les en-têtes de sécurité. **Restent à faire à la main** : 1, 5 à 11.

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

## Ensuite

- `docs/LIVRABLE_CONFORME.md` : l'URL y figure déjà ; joindre les captures des points 7 et 8, exporter en PDF (≤ 4 pages).
- Tester `/api/hit` en ligne incrémente le **vrai** compteur : utiliser la visite témoin (point 5) plutôt que des requêtes à la main.
- Vercel affichait 33 % d'erreurs de fonctions sur 6 h (4/12) : non expliqué, à regarder dans **Logs** (probablement les 400 volontaires de `spot` inconnu).
