# Répartition du travail à 5 (P1 à P5)

Noms : P1 ____ · P2 ____ · P3 ____ · P4 ____ · P5 ____ (à compléter ; attribuer selon les envies, pas le niveau).

**Règle d'or** : chacun travaille **uniquement dans ses fichiers** (rubrique « Fichiers »). Ce qui n'est pas listé chez vous n'est pas à vous. Un besoin chez un autre = un message, pas une modification.

## État actuel du dépôt (début de la phase d'équipe)

| Élément | État |
|---|---|
| Squelette (routes, CI, contrat Session, stockage) | fait, base commune |
| **P3** : données, Data Detective, espace Surfrider, conditions, `api/forecast` | **fait**, fusionné dans `main` ; reste à finir : voir fiche P3 |
| P1, P2, P4, P5 | pages = **titres vides** ; tout reste à faire |

## Vue d'ensemble

| | Mission | Pages | Défi servi |
|---|---|---|---|
| **P1** | Noyau : session, débrief, intégration, déploiement | `/session`, `/debrief` | (transverse) |
| **P2** | Identité visuelle, composants partagés, accueil, affiche | `/`, `/affiche`, 404 | (transverse) |
| **P3** | Données, espace Surfrider, Data Detective | `/surfrider` | Data Detective |
| **P4** | Bouée connectée, mode Traversée hors-ligne, FR/EN | `/sonde` + bandeau global | Ctrl+Alt+Lab, Getlink |
| **P5** | Conformité, mesure d'audience, GreenSkill, qualité | `/mentions`, `/confidentialite`, `/stats` | Conforme by design, GreenSkill |

---

## P1 — Noyau et intégration

- **Responsabilité** : que le site se lance, se déploie et que les 5 parties s'assemblent ; garde `main` verte.
- **Pages** : `src/pages/Session.jsx` (chrono qui continue hors-ligne), `src/pages/Debrief.jsx` (saisie en 20 s).
- **Composants à créer** : `features/session/Chrono`, `features/session/FormulaireDebrief`, liste des pastilles (observations/produits) générée depuis le contrat.
- **Fichiers dont P1 est seul responsable** : `index.html`, `src/main.jsx`, `src/App.jsx`, `src/routes.jsx`, `package.json`, `package-lock.json`, `vite.config.js`, `eslint.config.js`, `vercel.json`, `.gitignore`, `.gitattributes`, `.github/`, `src/contracts/session.js`, `src/store/sessions.js`, `src/features/session/`, `public/manifest.*`, configuration PWA.
- **Dépend de** : composants `design/` de P2 (en attendant : éléments HTML simples).
- **Ne modifie pas** : `features/surfrider`, `features/sonde`, `features/traversee`, `features/legal`, `features/affiche`, `src/design/`, `src/data/`.
- **Interfaces fournies** : `makeSession`, `validateSession`, `dureeMinutes`, `loadSessions`, `saveSession`. Contrat **gelé à 20h30**.
- **À brancher à la demande des autres** : lien de navigation (`App.jsx`), script d'audience (P5) dans `index.html`, `vite-plugin-pwa` (P4), `<BandeauDonneesDemo />` (P2) et `<BandeauTraversee />` (P4) montés dans `App.jsx`.
- **Tests** : validation du débrief ; calcul du chrono (fonction pure, sans horloge réelle) ; `saveSession` sans doublon (déjà fait).

## P2 — Design, accueil, affiche

- **Responsabilité** : l'identité SILLAGE (cahier des charges dans `docs/CONCEPT.md`) et tout ce qui est partagé visuellement.
- **Pages** : `src/pages/Home.jsx`, `src/pages/Affiche.jsx`, `src/pages/NotFound.jsx`.
- **Composants** (dans `src/design/`) : `tokens.css`, `Page`, `Bouton`, `Valeur`, `Pastille`, `Alerte`, `Modal`, `Toggle`, `PiedDePage` (liens légaux), **`BandeauDonneesDemo`** (« données de démonstration », réutilisé sur toutes les pages). Dans `features/affiche/` : `genererAffiche` (fonction pure : sessions → paramètres du dessin) et `Affiche` (SVG).
- **Fichiers** : `src/design/`, `src/features/affiche/`, `src/pages/Home.jsx`, `Affiche.jsx`, `NotFound.jsx`, `public/fonts/`, `src/index.css`.
- **Dépend de** : `loadSessions` (P1) ; `fetchConditions` (P3) pour l'accueil ; widget bouée de P4 (optionnel).
- **Ne modifie pas** : `App.jsx`, `routes.jsx`, `package.json` (demander à P1), toute `features/` d'un autre.
- **Interfaces fournies** : les composants ci-dessus, **publiés avant 19h30** même simples.
- **Contraintes** : polices **auto-hébergées** (Google Fonts interdit : Conforme) ; `prefers-reduced-motion` respecté ; contrastes ≥ 4,5:1.
- **Tests** : `genererAffiche` déterministe (mêmes sessions, mêmes paramètres) ; état vide (aucune session).

## P3 — Données et espace Surfrider (fait en grande partie)

- **Responsabilité** : les chiffres sont justes et le chiffre contrôlé est explicable (Data Detective).
- **Pages** : `src/pages/Surfrider.jsx` (fait).
- **Composants** : `features/surfrider/DataDetective` (fait). **À faire** : `features/conditions/Conditions` (affichage houle/période/marée, avec mention « données de repli » hors-ligne) que P2 place sur l'accueil.
- **Fichiers** : `src/data/`, `scripts/genData.mjs`, `api/forecast.js`, `src/features/conditions/`, `src/features/surfrider/`, `src/store/decisions.js`.
- **Dépend de** : `contracts/session.js` (P1) ; `BandeauDonneesDemo` (P2).
- **Ne modifie pas** : `contracts/session.js`, `store/sessions.js`, `src/design/`, `App.jsx`.
- **Interfaces fournies** : `fetchConditions(spotId)`, `findAnomalies`, `exposition`, `resumeParSpot`, `toCsv` ; `spots.json` pour tous.
- **Reste à faire** : vérifier `api/forecast` en ligne, export CSV, « laisser à vérifier », fuseau horaire, mobile (voir `docs/CHECKLIST_TECHNIQUE.md`).
- **Tests** : existants dans `tests/surfrider.test.js` (5 anomalies, repli hors-ligne). À ajouter : export CSV avec champs vides, conversion de fuseau.

## P4 — Bouée connectée et mode Traversée

- **Responsabilité** : défis Ctrl+Alt+Lab et Getlink ; le site reste utilisable sans réseau.
- **Pages** : `src/pages/Sonde.jsx`.
- **Composants** : `features/sonde/simulation.js` (cycle + bruit + pics, **graine fixe** pour être testable), `features/sonde/Sonde` (courbe/jauge en direct, seuil, bouton **« Simuler un dépassement »**), `features/sonde/WidgetBouee` (version réduite pour l'accueil), `features/traversee/BandeauTraversee`, `features/traversee/evenements.js` (remous, tunnel/sombre, anglais, retour français), `features/traversee/Quiz` (hors-ligne, bilingue), `src/i18n/fr.json` et `en.json` (écrans essentiels uniquement).
- **Fichiers** : `src/features/sonde/`, `src/features/traversee/`, `src/i18n/`, `src/contracts/mesure.js` (nouveau fichier, relu par P1).
- **Dépend de** : P1 pour le service worker (`vite-plugin-pwa`) et le montage global du bandeau ; P2 pour les composants.
- **Ne modifie pas** : `App.jsx`, `routes.jsx`, `package.json`, `features/` des autres.
- **Interfaces fournies** : `WidgetBouee`, `BandeauTraversee`, `useLangue()` (FR/EN), format de mesure dans `contracts/mesure.js`.
- **Tests** : simulation (même graine, même série ; dépassement forcé, état « alerte ») ; enchaînement des événements dans l'ordre.

## P5 — Conformité, GreenSkill, qualité

- **Responsabilité** : Conforme by design (documents vrais, mesure d'audience, PDF 4 p.), GreenSkill, relecture accessibilité, README final.
- **Pages** : `src/pages/Mentions.jsx`, `Confidentialite.jsx`, `Stats.jsx`.
- **Composants** : `features/legal/Mentions`, `features/legal/Confidentialite` (textes décrivant ce que fait **réellement** le site), `features/legal/BoutonsPartage` (≥ 2 réseaux, liens simples sans SDK), `features/legal/Stats` (état de la mesure d'audience).
- **Fichiers** : `src/features/legal/`, `api/hit.js` (si compteur maison), `docs/LIVRABLE_CONFORME.md` (source du PDF), **`greenskill/greenskill-analyser/`** (le skill, avec un `README` expliquant comment le copier dans `.claude/skills/`), `tests/legal.test.js`, `README.md` final.
- **Pourquoi `greenskill/` et pas `.claude/skills/`** : le contenu de `.claude/skills/` est ignoré par Git (liens symboliques d'outils déjà présents) ; un livrable placé là ne serait jamais envoyé sur GitHub.
- **Dépend de** : P1 pour le script d'audience dans `index.html` ; P2 pour `PiedDePage` et le placement de `BoutonsPartage` sur `/affiche` ; P3/P4 pour la liste des traitements et services tiers.
- **Ne modifie pas** : `index.html`, `package.json`, `design/`, `features/` des autres (signale, ne corrige pas).
- **Interfaces fournies** : `BoutonsPartage` ; la liste officielle des **domaines tiers autorisés** que tout le monde respecte.
- **Tests** : **« aucun domaine non déclaré »** (parcourt `src/` et `index.html`, échoue si une URL `https://` sort de la liste autorisée) ; les pages légales mentionnent chaque service tiers de la liste.

---

## Interfaces entre parties

```
P1 contracts + store ───────────► P2 (affiche), P3 (surfrider), P4 (sonde)
P2 design/ + BandeauDonneesDemo ─► tous
P3 fetchConditions, spots.json ──► P2 (accueil), P4 (repli hors-ligne)
P4 BandeauTraversee, WidgetBouee ► P1 (monté dans App.jsx), P2 (accueil)
P5 PiedDePage (liens), BoutonsPartage ► P2 (placement)
Fichiers « demandés à P1 » : App.jsx, routes.jsx, index.html, package.json, vite.config.js
```

Message type : « P1, ajoute `vite-plugin-pwa` ; je n'y touche pas. » Sans réponse en 10 min : maquette (données fixes) et on continue.

## Quand on est bloqué

1. Une ligne dans le salon d'équipe : « bloqué sur X, j'ai besoin de Y de la part de P?? ».
2. Pas de réponse en 10 min : maquette, on continue.
3. P1 arbitre ; si P1 est le goulot, P5 fusionne les PR simples.
