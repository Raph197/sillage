# SILLAGE — le carnet des surfeurs

> Nuit de l'Info 2026 · sujet « Surfeurs 2020 » · site en ligne : **https://sillage-mu-nine.vercel.app**

Chaque session laisse un sillage. Sillage est un carnet de session pour surfeurs : on lance un chrono en entrant dans l'eau, on note en 20 secondes ce qu'on a vu (déchets, mousse, odeur…) et les produits utilisés, et la saison se compose en **affiche risographie** (deux encres, bleu et corail, sur papier crème). Les mêmes données, agrégées, donnent à l'association (Surfrider) une vue de l'exposition des surfeurs par spot, avec un contrôle de fiabilité intégré.

Les chiffres de l'espace Surfrider et la bouée sont des **données de démonstration fictives** : un bandeau le rappelle sur toutes les pages.

## Fonctionnalités

| Page | Ce qu'elle fait | Défi |
|---|---|---|
| `/` Accueil | Conditions de mer en direct (Open-Meteo, via notre serveur), aperçu de la bouée | — |
| `/session` → `/debrief` | Chrono qui survit au rechargement et au hors-ligne, saisie fréquentation / observations / produits, résumé | — |
| `/affiche` | Affiche de saison générée (SVG déterministe), boutons de partage par simples liens | Conforme by design |
| `/surfrider` | Exposition par spot, export CSV, **« Peut-on se fier à ce chiffre ? »** : règle, sources, anomalies, rejeu, décision motivée et journal | Data Detective |
| `/sonde` | Bouée imaginaire « Veilleuse de La Torche » : turbidité simulée en direct, seuil réglable, « Simuler un dépassement », journal | Ctrl+Alt+Lab |
| Bandeau + `/traversee` | Mode « Traversée sous la Manche » : remous, tunnel sombre, interface anglaise, retour français, quiz bilingue hors-ligne (service worker) | Getlink |
| `/mentions`, `/confidentialite`, `/stats` | Documents propres au site, export/effacement des données locales, statistiques d'audience en lecture libre | Conforme by design |
| `greenskill/` | Skill Claude Code `greenskill-analyser` (15 règles, exemple mesuré sur notre code) | GreenSkill |

## Lancer en local

Prérequis : Node 22.

```powershell
npm install
```

```powershell
npm run dev
```

Puis http://localhost:5173. En local, `/api/*` n'est pas servi par Vite : l'accueil affiche les **données de repli** (mention visible) et `/stats` indique que la mesure n'est pas disponible. C'est normal.

Contrôles (identiques à la CI GitHub) :

```powershell
npm run lint; npm test; npm run build
```

Tester le hors-ligne : `npm run build` puis `npm run preview` (le service worker n'est actif qu'en production).

## Architecture

```
api/                 fonctions serveur Vercel (Node)
  forecast.js        proxy Open-Meteo Marine, liste fermée de spots, cache 15 min
  hit.js, stats.js   compteur de pages vues (Upstash Redis REST), sans cookie ni IP
src/
  contracts/         contrat de donnée Session (gelé), mesure de la sonde
  store/             seul accès au localStorage (sessions, session en cours, décisions)
  design/            design system riso : composants (Bouton, Valeur, Pastille…) et design.css
  features/          une fonctionnalité = un dossier (logique pure .js + composants .jsx)
    session/ affiche/ surfrider/ conditions/ sonde/ traversee/ legal/
  pages/             une page par route (routes.jsx)
  i18n/              fr.json / en.json (mode Traversée)
  data/              sessions de démonstration, spots, repli des prévisions
public/sw.js         service worker (hors-ligne)
tests/               Vitest : logique pure + contrôles de conformité (aucun domaine non déclaré)
greenskill/          livrable du défi GreenSkill
docs/                stratégie, architecture, équipe, mise en ligne, livrable Conforme, bilan
```

Principes : données des utilisateurs **uniquement sur leur appareil** ; le serveur ne voit qu'un compteur anonyme ; aucune police, aucun script externe ; tout domaine externe est déclaré dans `src/features/legal/tiers.js` (un test échoue sinon).

## Technologies

Vite 7, React 19, React Router 7, CSS natif, SVG fait main, `localStorage`, service worker, Vitest + jsdom, ESLint 9, fonctions serveur Vercel, Upstash Redis (API REST, sans dépendance), Open-Meteo Marine. Polices auto-hébergées (OFL) : Big Shoulders Display, JetBrains Mono.

## Mise en production

Hébergement Vercel (déploiement automatique à chaque push sur `main`, fonctions à Londres `lhr1`). Le compteur exige deux variables d'environnement **dans Vercel uniquement** : `UPSTASH_REDIS_REST_URL` et `UPSTASH_REDIS_REST_TOKEN`. Sans elles, `/api/stats` répond 503 et la page `/stats` le dit. Pas à pas : [docs/MISE_EN_LIGNE.md](docs/MISE_EN_LIGNE.md).

## Équipe : répartition

| Rôle | Périmètre | Défi |
|---|---|---|
| P1 | Noyau : session, débrief, routes, déploiement | transverse |
| P2 | Identité visuelle, composants, accueil, affiche | transverse |
| P3 | Données, espace Surfrider, Data Detective | Data Detective |
| P4 | Bouée connectée, mode Traversée, FR/EN | Ctrl+Alt+Lab, Getlink |
| P5 | Conformité, audience, GreenSkill, qualité | Conforme by design, GreenSkill |

Chacun travaille dans ses dossiers, par branche et pull request vers `main` (CI verte obligatoire). Détails : [docs/TEAM_ASSIGNMENTS.md](docs/TEAM_ASSIGNMENTS.md), [docs/TEAM_WORKFLOW.md](docs/TEAM_WORKFLOW.md).

## Documents

| | |
|---|---|
| Bilan final, état des 5 défis, vérifications manuelles | [docs/BILAN_FINAL.md](docs/BILAN_FINAL.md) |
| Livrable Conforme by design (source du PDF) | [docs/LIVRABLE_CONFORME.md](docs/LIVRABLE_CONFORME.md) |
| Stratégie, analyse des sujets et des 34 défis | [docs/STRATEGIE.md](docs/STRATEGIE.md), [docs/ANALYSE_SUJETS.md](docs/ANALYSE_SUJETS.md), [docs/ANALYSE_DEFIS.md](docs/ANALYSE_DEFIS.md) |
| Concept, architecture, planning | [docs/CONCEPT.md](docs/CONCEPT.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/ROADMAP.md](docs/ROADMAP.md) |
| Points techniques | [docs/CHECKLIST_TECHNIQUE.md](docs/CHECKLIST_TECHNIQUE.md) |
