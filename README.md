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
| Bandeau + `/traversee` | Mode « Traversée sous la Manche » : 5 min, réseau réellement coupé pour l'appli, remous, tunnel sombre, interface anglaise, retour français, quiz famille bilingue (voir ci-dessous) | Getlink |
| `/mentions`, `/confidentialite`, `/stats` | Documents propres au site, export/effacement des données locales, statistiques d'audience en lecture libre | Conforme by design |
| `.claude/skills/greenskill-analyser/`, `greenskill/` | Skill Claude Code `greenskill-analyser` (25 règles, pré-scan, banc de mesure) et sa restitution (PapaParse, turndown, mustache.js, Sillage ; tokens contre gain) | GreenSkill |

## Mode « Traversée sous la Manche » (défi Getlink)

La traversée du Shuttle dure 35 minutes, souvent sans réseau. Le bouton **« Lancer la traversée »**, en haut de chaque page, la rejoue en 5 minutes pendant que l'on continue à utiliser Sillage. Le réseau n'est pas seulement annoncé comme coupé : pendant le tunnel, tout appel réseau de l'appli échoue vraiment.

| Temps | Événement | Ce qui change |
|---|---|---|
| 0:00 | 🚆 Départ | réseau bon |
| 0:12 | 🌊 Remous sous la Manche | l'écran tremble 5 s ; réseau **faible** (+6 s par requête) |
| 0:17 | Mer calme | réseau faible : au bout de 4 s, les prévisions passent sur la dernière valeur connue |
| 0:30 | 🌑 Passage dans le tunnel | mode sombre ; réseau **coupé** |
| 1:15 | 🇬🇧 Contrôle britannique | toute l'interface utile passe en anglais |
| 1:45 | 🇫🇷 Retour côté français | retour au français |
| 2:00 | 🎲 Pause en famille | quiz bilingue hors connexion, seul ou en deux équipes |
| 5:00 | 🏁 Arrivée | le réseau revient, les prévisions repassent en direct |

**Démo en une minute** : `/traversee` → « Lancer la traversée », puis les boutons « Y aller » de la frise sautent directement à chaque événement. Pendant le tunnel, ouvrir l'accueil (« Hors connexion : dernière valeur connue »), puis lancer et enregistrer une session : tout marche.

### Choix d'ergonomie
- **Un seul endroit à regarder** : le bandeau du haut, présent sur toutes les pages, dit ce qui se passe (une phrase par événement, un pictogramme), où l'on en est (barre de trajet, temps restant) et l'état du réseau (pastille « Réseau : bon / faible / coupé (simulé) »).
- **Chaque message dit l'effet et la conséquence** : « Dans le tunnel : mode sombre, plus de réseau. Votre session continue, tout reste sur l'appareil. » On sait ce qui a changé et qu'on ne perd rien.
- **On ne bloque jamais l'utilisateur** : le mode se lance et s'arrête en un clic depuis n'importe quelle page ; une session en cours, un quiz commencé ou un formulaire à moitié rempli survivent aux changements de thème et de langue.
- **Pause en famille** : dix questions courtes (le tunnel, des mots anglais, la mer qu'on protège), une explication « Le savais-tu ? » après chaque réponse, juste ou non, et un mode **deux équipes** qui répondent à tour de rôle (Mouettes contre Phoques). Pendant la pause, le bandeau propose « Jouer au quiz » depuis n'importe quelle page.
- **Bilingue de bout en bout** pour les écrans essentiels : accueil, carnet de session, résumé, Traversée et quiz (les questions passent en défi « In French, … is ? »). Les pages légales restent en français, langue de leur valeur juridique.

### Accessibilité
- Une seule zone `role="status"`, toujours présente, annonce chaque changement d'état aux lecteurs d'écran ; le verdict du quiz est annoncé de la même façon.
- `lang` de la page suit la langue affichée (prononciation correcte en anglais).
- **Mouvement réduit** respecté : si le système le demande, l'écran ne tremble pas et le bandeau le dit.
- Mode sombre vérifié au contraste (papier et encre inversés, bleu éclairci) ; l'état du réseau se lit par le mot, l'icône et le motif de la pastille, jamais par la couleur seule ; la bonne réponse du quiz est marquée en texte (✓ et « bonne réponse » pour les lecteurs d'écran), pas seulement en couleur.
- Quiz jouable entièrement au clavier : après « Valider », le focus va sur « Question suivante », puis sur la première réponse ; à la fin, sur le score.
- Cibles tactiles de 44 px, bandeau compact sur mobile (moins d'un quart de l'écran).

### Gestion du mode dégradé
- **Réseau simulé** (`src/features/traversee/reseau.js`) : pendant la traversée, `fetch` est enveloppé. « Coupé » échoue immédiatement comme un vrai réseau absent ; « faible » ajoute 6 s de latence. Toute l'appli le subit (prévisions, statistiques, audience), sans outil de développement.
- **Délais maximum** : les prévisions abandonnent au bout de 4 s et affichent la dernière valeur connue, marquée « Hors connexion : dernière valeur connue ». Quand le réseau revient, elles se rechargent seules.
- **Données locales d'abord** : sessions, chrono et préférences sont dans le `localStorage`, rien n'attend le serveur ; le chrono est calculé depuis l'heure de départ, donc juste même après un rechargement.
- **Service worker** (`public/sw.js`) : l'application se recharge sans connexion (page réseau d'abord avec 3 s max, sinon copie en cache ; fichiers statiques en cache d'abord).
- **Vraie coupure aussi** : hors du mode simulé, le bandeau détecte une vraie perte de réseau (`online`/`offline`) ou une connexion 2G (`navigator.connection`, Chrome/Edge/Android) et le dit, avec la même pastille.
- **La traversée survit au rechargement** : son heure de départ est gardée dans le `sessionStorage` de l'onglet.
- Ce qui attend le réseau est dit honnêtement sur `/traversee` : statistiques de visite et compteur de pages vues.

Tests : `tests/traversee.test.js` (chronologie, réseau simulé coupé/faible/délai max, détection du réseau réel, traductions complètes et cohérentes, score du quiz seul et par équipe).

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
  i18n/              fr.json / en.json (accueil, session, débrief, Traversée)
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
