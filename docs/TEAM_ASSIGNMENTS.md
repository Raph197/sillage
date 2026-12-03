# Répartition du travail à 5

Noms à remplir : P1 ____ · P2 ____ · P3 ____ · P4 ____ · P5 ____ (attribuer selon les envies, pas le niveau : Claude Code assiste chacun).

| | Rôle | Fichiers dont il est **seul responsable** | Livre aux autres | Défi principal |
|---|---|---|---|---|
| **P1** | Chef d'intégration + noyau | `index.html`, `src/main.jsx`, `App.jsx`, `routes.jsx`, `contracts/`, `store/`, `features/session/`, `package.json`, `vite.config.js`, `.github/`, `api/` (déploiement) | squelette (19h15), contrats de données, déploiement continu | (transverse) |
| **P2** | Direction artistique + front | `src/design/`, `features/affiche/`, `pages/Home`, `pages/NotFound`, `public/fonts` | tokens, composants partagés (19h30), affiche | (transverse, prépare l'identité) |
| **P3** | Données + espace Surfrider | `src/data/`, `api/forecast`, `features/conditions/`, `features/surfrider/` | `spots`, `seed`, prévisions, bloc « Pourquoi ce chiffre ? » | **Data Detective** |
| **P4** | Objet connecté + mode Traversée | `features/sonde/`, `features/traversee/`, `src/i18n/`, config du service worker (demandée via P1) | bouée simulée, bandeau hors-ligne, FR/EN | **Ctrl+Alt+Lab** + **Getlink** |
| **P5** | Conformité, GreenSkill, qualité | `features/legal/`, `api/hit`, `docs/LIVRABLE_CONFORME.pdf` (source), `.claude/skills/greenskill-analyser/`, `tests/` communs, README final, script de démo | pages légales, mesure d'audience, skill, audit accessibilité | **Conforme** + **GreenSkill** |

## Interfaces (ce qu'on se promet)

- **Format de session** : défini par P1 dans `contracts/` à 19h15, **gelé à 20h30** ; toute modification ensuite = PR validée par tous.
- **Lecture/écriture des sessions** : uniquement via `store/` (P1) ; personne n'écrit directement dans `localStorage`.
- **Composants** : consommés depuis `design/` (P2). Un composant manquant → message à P2, qui le crée sous 30 min ; en attendant on utilise un élément HTML simple (jamais de copie locale).
- **Textes** : tout texte visible passe par `i18n/` pour les écrans essentiels (P4) ; ailleurs, texte en français directement.
- **Pages** : une `page` est un mince assemblage ; la logique reste dans `features/<votre dossier>`.

## Détail par personne (5 premières heures)

**P1** — 18h30 dépôt GitHub + invitations + Vercel relié ; 19h15 squelette (routes vides, thème importé, CI) ; 20h session chrono ; 21h débrief ; 22h première mise en ligne ; puis intégration, déploiement, résolution des conflits.
**P2** — 18h30 tokens + polices + 3 composants (Bouton, Valeur, Pastille) ; 19h30 Page/Alerte/Modal ; 20h30 accueil ; 22h affiche SVG v1 ; 00h affiche v2 (taches, partage).
**P3** — 18h30 `spots.json` + `sessions.seed.json` (avec les anomalies) ; 19h30 `api/forecast` + repli ; 21h bloc conditions ; 22h espace Surfrider (agrégation, tableau) ; 23h30 Data Detective (source, règle, rejeu, décision).
**P4** — 18h30 modèle de simulation (cycle + bruit + pics) ; 20h `/sonde` en direct + seuil + bouton « Simuler un dépassement » ; 22h bandeau + événements Traversée ; 00h i18n FR/EN essentiels + quiz hors-ligne ; 01h30 service worker validé en mode avion.
**P5** — 18h30 inventaire des traitements + choix mesure d'audience ; 20h pages légales v1 + script de mesure (via P1) ; 21h skill GreenSkill v1 ; 23h registre + PDF ; 01h audit contrastes/clavier ; 03h passage du skill sur le code (avant/après) ; 05h README final.

## Quand quelqu'un est bloqué

1. Il le dit **dans le salon d'équipe** (une ligne : « bloqué sur X, besoin de Y de la part de Z »).
2. Si Z ne répond pas en 10 min, il utilise une **maquette** (données fixes) et continue.
3. Le chef d'intégration (P1) arbitre ; si P1 est le goulot, P5 le seconde (merge des PR faciles).
