# Checklist des points techniques en attente

Statut : ☐ à faire · ☑ fait · ⚠ constaté mais pas corrigé. Propriétaire entre parenthèses. Dernière vérification : **non faite** pour tout ce qui n'est pas coché.

## 1. API météo sur Vercel (P3, avec P1)

- ☑ L'API Open-Meteo répond (test direct `curl`, le 3/12).
- ☐ `https://<site>.vercel.app/api/forecast?spot=torche` renvoie `wave_height`, `wave_period`, `wave_direction` et `source: open-meteo`.
- ☐ `…/api/forecast?spot=xx` renvoie **400** (liste fermée de spots).
- ☐ Hors-ligne (mode avion dans les outils du navigateur) : l'accueil affiche les valeurs de repli **avec la mention « données de repli »**.
- ☐ L'import JSON de `api/forecast.js` (`with { type: 'json' }`) fonctionne sur la version de Node utilisée par Vercel. **Non testé : seule inconnue technique du déploiement.** Si le déploiement échoue sur cette ligne, remplacer l'import par un fichier JS (`spots.js`).
- ☐ Conditions d'usage d'Open-Meteo relues (usage gratuit non commercial ?).
- ☐ Aucune clé API dans le dépôt ni dans le navigateur (aucune n'est nécessaire aujourd'hui).

## 2. Export CSV (P3)

- ☐ Le bouton télécharge `sessions.csv`.
- ☐ Le fichier s'ouvre correctement dans Excel/LibreOffice (séparateur `;`, accents : tester l'encodage ; ajouter un BOM UTF-8 si les accents sont cassés).
- ☐ Une session avec champ vide ou avec `;` dans le texte ne décale pas les colonnes (**non géré aujourd'hui** : le pseudo est du texte libre).
- ☐ Nombre de lignes = nombre de sessions + 1 (couvert par un test).

## 3. Choix « laisser à vérifier » (P3)

- ☑ Le choix « Accepter la correction » est enregistré et survit au rechargement (testé dans le navigateur).
- ☐ Choisir **« Laisser l'anomalie à vérifier »**, saisir un motif, enregistrer : l'entrée apparaît dans le journal avec la mention « laissée à vérifier » après rechargement.
- ☐ Enregistrer **sans motif** est impossible.
- ☐ Deux décisions successives sur le même spot : les deux sont listées (le journal s'appuie sur l'horodatage comme clé : deux enregistrements dans la même seconde pourraient entrer en collision, **à corriger** avec un identifiant).
- ☐ Le choix reste visible quand on change de spot et qu'on revient.

## 4. Fuseau horaire (P3, P1)

- ⚠ Les dates sont stockées et affichées en **UTC** (le journal affichait 18h20 pour 19h20 à Paris).
- ☐ Décider : afficher l'heure **locale** (recommandé) en gardant l'UTC dans les données.
- ☐ Afficher la date du journal avec `toLocaleString('fr-FR')`.
- ☐ Test : une session à 23h30 UTC un 31/10 s'affiche le 01/11 à Paris (passage à l'heure d'hiver à vérifier).
- ☐ La durée (fin − début) reste correcte autour d'un changement d'heure.

## 5. Affichage mobile (P2 pour le visuel, chacun pour son écran)

- ☐ Chaque page testée à **360 px** de large (outils du navigateur, mode appareil) : pas de défilement horizontal.
- ☐ Les **tableaux** (`/surfrider`) restent lisibles : défilement dans leur cadre ou version empilée.
- ☐ Zones tactiles ≥ 44 px (boutons, pastilles, radios).
- ☐ Texte lisible en plein soleil (contraste ≥ 4,5:1).
- ☐ Test sur un **vrai téléphone** avec l'adresse Vercel, en 4G.
- ⚠ Aujourd'hui, aucun style n'existe : tout reste à faire.

## 6. Mention « données synthétiques » sur toutes les pages (P2 compose, P1 monte)

- ☑ `/surfrider` affiche la mention (texte simple).
- ☐ Composant unique `BandeauDonneesDemo` (P2).
- ☐ Monté **une fois** dans `App.jsx` (P1), donc visible sur **toutes** les routes, y compris `/mentions`, `/confidentialite`, `/stats` et la 404.
- ☐ Les mentions légales et la politique de confidentialité disent que les chiffres sont fictifs (P5).
- ☐ Les documents Data Detective (PDF/README) le disent aussi.
- ☐ Les sessions de l'utilisateur sont distinguées des sessions synthétiques dans l'espace Surfrider (champ `synthetique`).

## 7. Autres vérifications avant la mise en ligne

- ☐ `vercel.json` : un rafraîchissement sur `/surfrider` ne donne pas de 404.
- ☐ `npm run lint`, `npm test`, `npm run build` verts depuis un **clone propre** (fait pour `main` au commit de fusion ; à refaire avant le rendu).
- ☐ Onglet Réseau du navigateur : aucune requête vers un domaine non listé (Conforme).
- ☐ CI GitHub verte.
