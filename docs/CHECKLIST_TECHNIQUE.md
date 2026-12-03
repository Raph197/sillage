# Checklist des points techniques en attente

Statut : ☐ à faire · ☑ fait · ⚠ constaté mais pas corrigé. Propriétaire entre parenthèses. Dernière vérification : **non faite** pour tout ce qui n'est pas coché.

## 1. API météo sur Vercel (P3, avec P1)

- ☑ L'API Open-Meteo répond (test direct `curl`, le 3/12).
- ☑ (3/12, en ligne) `https://<site>.vercel.app/api/forecast?spot=torche` renvoie `wave_height`, `wave_period`, `wave_direction` et `source: open-meteo`.
- ☑ (3/12) `…/api/forecast?spot=xx` renvoie **400** (liste fermée de spots).
- ☐ Hors-ligne (mode avion dans les outils du navigateur) : l'accueil affiche les valeurs de repli **avec la mention « données de repli »**.
- ☑ (3/12, fonctionne sur Vercel) L'import JSON de `api/forecast.js` (`with { type: 'json' }`) fonctionne sur la version de Node utilisée par Vercel. **Non testé : seule inconnue technique du déploiement.** Si le déploiement échoue sur cette ligne, remplacer l'import par un fichier JS (`spots.js`).
- ☐ Conditions d'usage d'Open-Meteo relues (usage gratuit non commercial ?).
- ☐ Aucune clé API dans le dépôt ni dans le navigateur (aucune n'est nécessaire aujourd'hui).

## 2. Export CSV (P3)

- ☐ Le bouton télécharge `sessions.csv`.
- ☐ Le fichier s'ouvre correctement dans Excel/LibreOffice (BOM UTF-8 ajouté pour les accents ; **non testé dans Excel**).
- ☑ Un champ avec `;`, guillemets ou retour à la ligne ne décale plus les colonnes ; les formules Excel (`=`, `+`, `-`, `@` en tête) sont neutralisées (test automatique).
- ☐ Nombre de lignes = nombre de sessions + 1 (couvert par un test).

## 3. Choix « laisser à vérifier » (P3)

- ☑ Le choix « Accepter la correction » est enregistré et survit au rechargement (testé dans le navigateur).
- ☑ « Laisser l'anomalie à vérifier » + motif : enregistré dans le stockage local (testé dans le navigateur). ☐ Vérifier l'affichage de la mention « laissée à vérifier » après rechargement.
- ☑ Enregistrer **sans motif** est impossible (testé dans le navigateur).
- ☑ Chaque décision a un identifiant unique (test automatique) ; deux enregistrements rapprochés ne se confondent plus.
- ☐ Le choix reste visible quand on change de spot et qu'on revient.

## 4. Fuseau horaire (P3, P1)

- ☑ Les données restent en **UTC** ; l'affichage (tableau Data Detective, journal) est en **heure de Paris**.
- ☑ Test : 23h30 UTC le 31/10/2026 s'affiche le 01/11/2026 à Paris.
- ☐ La durée (fin − début) reste correcte autour d'un changement d'heure.

## 5. Affichage mobile (P2 pour le visuel, chacun pour son écran)

- ☑ Chaque page testée à **360 px** de large (navigateur intégré, 4/12) : pas de défilement horizontal.
- ☑ Les **tableaux** défilent dans leur cadre (clavier : focus + flèches).
- ☑ Zones tactiles ≥ 44 px mesurées sur boutons, liens de navigation et champs (hors cases à cocher, dont le libellé est cliquable et fait 44 px).
- ☑ Contraste ≥ 4,5:1 : aucune alerte axe-core sur les 11 routes, thème clair et sombre. ☐ Test en plein soleil sur un vrai téléphone.
- ☐ Test sur un **vrai téléphone** avec l'adresse Vercel, en 4G.

## 6. Mention « données synthétiques » sur toutes les pages (P2 compose, P1 monte)

- ☑ `/surfrider` affiche la mention (texte simple).
- ☑ Composant unique `BandeauDonneesDemo` (P2).
- ☑ Monté **une fois** dans `App.jsx` (P1), donc visible sur **toutes** les routes, y compris `/mentions`, `/confidentialite`, `/stats` et la 404.
- ☑ Les mentions légales et la politique de confidentialité disent que les chiffres sont fictifs (P5).
- ☐ Les documents Data Detective (PDF/README) le disent aussi.
- ☑ (3/12, compte séparé sur `/surfrider`) Les sessions de l'utilisateur sont distinguées des sessions synthétiques dans l'espace Surfrider (champ `synthetique`).

## 7. Autres vérifications avant la mise en ligne

- ☑ (3/12) `vercel.json` : un rafraîchissement sur `/surfrider` ne donne pas de 404.
- ☐ `npm run lint`, `npm test`, `npm run build` verts depuis un **clone propre** (fait pour `main` au commit de fusion ; à refaire avant le rendu).
- ☑ (3/12, 7 pages en ligne) Onglet Réseau du navigateur : aucune requête vers un domaine non listé (Conforme).
- ☐ CI GitHub verte.

## 8. P4 / P5 (ajouté le 4/12)

- ☑ Sonde : simulation déterministe testée, dépassement simulé vérifié dans le navigateur (valeur, alerte, journal, titre de l'onglet).
- ☑ Mode Traversée : chronologie testée (tests) et vérifiée dans le navigateur (remous, tunnel sombre, anglais, retour français, pause quiz) ; hors-ligne vérifié sous Edge avec `vite preview` (service worker, rechargement hors connexion, navigation, repli des conditions).
- ⚠ Service worker actif sur Vercel (« Prêt pour le hors-ligne », 3/12) ; rechargement hors connexion sur Vercel non testé (HTTPS réel) ; le navigateur intégré de l'appli Claude refuse les service workers.
- ☑ Accessibilité : axe-core, 0 violation WCAG A/AA sur 11 routes × 2 thèmes. ☐ Lecteur d'écran réel (NVDA/VoiceOver) non testé.
- ⚠ **Compteur : 503 en ligne le 3/12** (base Upstash créée à Londres, variables absentes de Vercel) : ajouter `UPSTASH_REDIS_REST_URL` et `UPSTASH_REDIS_REST_TOKEN` dans Vercel, puis faire la visite témoin.
- ☐ Renseigner `EDITEUR` dans `src/features/legal/tiers.js` (équipe, responsable, contact). ☑ Adresse hébergeur et lieux des sous-traitants (3/12).
- ☐ Skill GreenSkill non déclenché en conditions réelles dans Claude Code (copier dans `.claude/skills/` puis essayer « réduis la consommation de src/features/surfrider »).
