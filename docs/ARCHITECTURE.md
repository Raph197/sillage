# Architecture technique (aucun code écrit à ce stade)

Principe : **le plus simple qui tient 13 h à 5 débutants**. Un site statique + **une seule** fonction serveur. Les données sont des fichiers JSON ; l'état de l'utilisateur est dans le navigateur.

## 1. Stack recommandée et pourquoi

| Choix | Pourquoi | Alternative écartée |
|---|---|---|
| **Vite + React (JavaScript, pas TypeScript)** | Claude Code est très fiable sur React ; composants = unités de travail parallèles ; démarrage en secondes ; JS évite la friction des types pour des L1 | Next.js (serveur, plus de pièges de build) ; HTML/JS « à la main » (difficile à répartir sur 5 personnes) |
| **React Router** | une page = un fichier = un propriétaire | — |
| **CSS natif avec variables (tokens) + CSS Modules** | identité visuelle propre ; pas de look « Tailwind par défaut » ; pas de dépendance | Tailwind / UI kits (rendu générique, poids) |
| **Graphiques en SVG faits main** | l'affiche *est* le graphique ; zéro bibliothèque ; léger (GreenSkill) | Chart.js, D3 |
| **`vite-plugin-pwa` (service worker)** | hors-ligne réel pour Getlink et pour l'usage plage | cache manuel |
| **Vitest + ESLint** | tests/lint rapides, intégrés à Vite | Jest |
| **Hébergement : Vercel (dépôt GitHub relié) + dossier `api/`** | déploiement automatique à chaque merge ; une fonction serveur pour la météo et le compteur | Netlify, Cloudflare Pages (équivalents) ; VPS (trop long) |
| **Données météo marine : Open-Meteo Marine API** (gratuite, sans clé ; conditions d'usage à relire) via **notre fonction `api/forecast`** | pas de clé à cacher ; l'IP du visiteur n'est pas envoyée à un tiers (Conforme) ; réponse mise en cache ; **repli sur des données figées** hors-ligne | appel direct depuis le navigateur |
| **Mesure d'audience : Umami Cloud (lien public de lecture) _ou_ compteur maison dans `api/`** | preuve de « visite témoin » simple ; choix à confirmer par P5 au regard des conditions CNIL d'exemption | Google Analytics (consentement, hors-sujet) |
| **Stockage utilisateur : `localStorage`** (sessions, réglages, décisions Data Detective) | aucune base à gérer ; cohérent avec « données chez l'utilisateur » (Conforme) | Supabase/Firebase (comptes, RGPD, temps) |

**Hors périmètre volontaire** : compte utilisateur, base de données serveur, cartes à tuiles (fuite d'IP + hors-ligne impossible), WebGL/3D, bibliothèques d'animation lourdes, TypeScript.

## 2. Structure des dossiers

```
/ (racine du dépôt)
├─ README.md
├─ docs/                        # ces documents (P1)
├─ .claude/skills/greenskill-analyser/  # le skill GreenSkill (P5)
├─ greenskill/                       # restitution GreenSkill
├─ .github/workflows/ci.yml     # lint + test + build (P1)
├─ api/                         # fonctions serveur (P3 : forecast ; P5 : hit)
├─ public/                      # icônes, manifest, polices auto-hébergées
├─ src/
│  ├─ main.jsx, App.jsx, routes.jsx        # P1
│  ├─ contracts/                # formats de données partagés (P1, modifiable par PR validée par tous)
│  ├─ store/                    # lecture/écriture localStorage (P1)
│  ├─ design/                   # tokens CSS, composants UI partagés (P2)
│  ├─ features/
│  │  ├─ session/               # chrono, débrief                  (P1)
│  │  ├─ conditions/            # conditions + prévisions          (P3)
│  │  ├─ affiche/               # génération SVG de l'affiche      (P2)
│  │  ├─ surfrider/             # espace expert + Data Detective   (P3)
│  │  ├─ sonde/                 # jumeau numérique Ctrl+Alt+Lab    (P4)
│  │  ├─ traversee/             # mode Getlink, quiz, i18n FR/EN   (P4)
│  │  └─ legal/                 # mentions, confidentialité, stats (P5)
│  ├─ pages/                    # une page fine par route, qui assemble des features
│  └─ data/                     # spots.json, sessions.seed.json, forecast.fallback.json (P3)
└─ tests/                       # tests par feature (chacun écrit les siens)
```

## 3. Pages (routes)

| Route | Contenu | Propriétaire |
|---|---|---|
| `/` | Conditions du spot + gros bouton « Je vais à l'eau » + widget bouée | P2 (mise en page) |
| `/session` | session en cours (chrono hors-ligne) | P1 |
| `/debrief` | saisie en 20 s | P1 |
| `/affiche` | affiche personnelle + partage | P2 |
| `/surfrider` | affiche collective, tableau, export CSV, bloc **Pourquoi ce chiffre ?** | P3 |
| `/sonde` | jumeau numérique de la bouée | P4 |
| `/mentions`, `/confidentialite`, `/stats` | pages légales | P5 |
| `*` | 404 soignée | P2 |

## 4. Composants partagés (P2 les livre, les autres les consomment)

`Page` (cadre + titre), `Bouton` (principal/secondaire), `Pastille` (observation à toucher), `Valeur` (grande donnée typographique), `Alerte` (info/avertissement/critique, lisible par lecteur d'écran), `Toggle`, `Modal` (focus piégé), `BarreNavigation`, `BandeauTraversee` (état hors-ligne).
**Règle** : un composant partagé n'est modifié que par P2 ; les autres demandent par message.

## 5. Données nécessaires

| Fichier / structure | Contenu | Propriétaire |
|---|---|---|
| `spots.json` | 8-10 spots (ville, nom, latitude/longitude à **vérifier**, orientation) | P3 |
| `sessions.seed.json` | ~150 sessions **synthétiques**, étiquetées comme telles dans l'UI, dont **4-6 anomalies volontaires** (doublon, fin avant début, durée aberrante) | P3 |
| Session (contrat) | id, spot, date, début, fin, durée, fréquentation (baigneurs, pratiquants, bateaux pêche/loisir/voile), observations (déchets, mousse, odeur, couleur, autre), produits (crème solaire, parfum/déodorant, hydratante, maquillage, essence, cigarette, engrais/pesticides, peinture, autre), pseudonyme optionnel | P1 (`contracts/`) |
| Décision Data Detective (contrat) | résultat, anomalie, décision (accepter/laisser à vérifier), motif libre, horodatage | P3 |
| Mesure de la bouée (contrat) | horodatage, température, turbidité, indicateur bactérien (simulé), état (ok/alerte) | P4 |
| `forecast.fallback.json` | dernière prévision figée par spot (hors-ligne) | P3 |
| `i18n/fr.json`, `en.json` | textes **des écrans essentiels uniquement** (accueil, session, débrief, quiz) | P4 |

La liste des champs vient du PDF Surfrider (« liste non exhaustive ») ; tout champ ajouté doit rester optionnel (le sujet critique la fiche papier fastidieuse).

## 6. Fonctionnalités

**Indispensables** (sans elles, ni le sujet ni un défi n'est valide) : conditions d'un spot ; session chrono ; débrief 20 s ; stockage local ; affiche personnelle ; espace Surfrider (vue agrégée + export CSV) ; bloc Data Detective complet ; bouée simulée avec bouton « Simuler un dépassement » ; mode Traversée complet (5 événements) ; pages légales + mesure d'audience ; skill GreenSkill ; accessibilité clavier/contrastes ; mise en ligne.
**Secondaires** (si tout est vert à 02h30) : partage d'image de l'affiche ; plusieurs spots favoris ; pagination du tableau Surfrider ; sons d'ambiance **désactivés par défaut** ; remplaçant n°2 (Bug dans la matrice) *seulement si les 5 défis sont verts*.
**Abandonnées** : comptes, e-mails, carte à tuiles, P2P, IA générative dans le produit (sauf si MCP est basculé), multi-langue complet, notifications push.

## 7. Dépendances entre les parties

```
P1 contracts/ + store/  ──►  P2 affiche, P3 surfrider, P4 sonde & traversee (consomment les formats)
P2 design/ (composants)  ──►  toutes les pages
P3 data/ + api/forecast  ──►  P1 conditions (home), P4 traversee (repli hors-ligne)
P4 traversee (service worker + i18n)  ──►  touche routes.jsx : via P1 uniquement
P5 legal + hit            ──►  pied de page global (via P2) et script de mesure (index.html : via P1)
```
Fichiers à **un seul propriétaire** même s'ils concernent tout le monde : `index.html`, `routes.jsx`, `package.json`, `vite.config.js` → **P1**. Un besoin ? Message « P1, ajoute X » (on ne l'édite pas soi-même).
