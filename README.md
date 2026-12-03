# Nuit de l'Info 2026 — dossier de stratégie

> Statut au 3/12/2026 ~18h30 : analyse terminée, **aucun code écrit**. Les 3 PDF et les 34 fiches de défis du site officiel ont été lus. Les faits, les hypothèses et les recommandations sont distingués dans chaque document.

## La décision en 6 lignes

1. **Sujet recommandé : Surfeurs 2020** (2ᵉ choix : Explorateur 2018 ; déconseillé : Musée 2026, avec ses raisons dans `docs/STRATEGIE.md`).
2. **5 défis maximum par équipe** (règle du site) : **Data Detective · Conforme by design · Ctrl+Alt+Lab · GreenSkill · Getlink**. Remplaçants : IA qu'à demander (MCP), Bug dans la matrice, Mascotte.
3. **Concept : « SILLAGE »**, un carnet de session qui compose une affiche de la saison (style riso) ; la même affiche sert de vue collective pour Surfrider et de point d'entrée de Data Detective.
4. **Stack** : Vite + React (JS), CSS natif, SVG fait main, `localStorage`, une fonction serveur, Vercel.
5. **5 rôles, un dossier par personne**, `main` protégée, fusions groupées, première mise en ligne à 22h.
6. **Gel du code à 07h00** ; fin officielle 08h01.

## Défis : intégrés, pas séparés

Le site officiel dit qu'un défi est « un aspect orthogonal » du sujet, « traité (ou ajouté) en lien avec ce dernier », et chaque fiche exige l'intégration au projet (Data Detective : « intégrer un contrôle à l'application » ; Getlink : « ajoutez à votre projet » ; Conforme : rendre « le site de votre défi national » conforme). Un seul site, plusieurs fonctionnalités, jugées chacune par son jury. Jugement séparé ≠ projet séparé.

## Lancer le projet

`npm install` puis `npm run dev` · contrôles identiques à la CI : `npm run lint && npm test && npm run build`.

## À faire dans l'heure (urgent)

1. Poster les **6 questions** aux organisateurs (liste dans `docs/ANALYSE_SUJETS.md`, §0) : choix libre du sujet ? un seul par équipe ? jugés séparément ? heure limite des défis ? règles IA 2026 ? où remettre les livrables ?
2. **Déclarer les 5 défis** avant l'heure limite (inconnue).
3. Créer le dépôt GitHub, attribuer P1-P5 (`docs/TEAM_ASSIGNMENTS.md`).

## Sommaire

| Livrable demandé | Fichier |
|---|---|
| 1. Comparaison des 3 sujets | [docs/ANALYSE_SUJETS.md](docs/ANALYSE_SUJETS.md) |
| 2. Analyse de tous les défis (34) | [docs/ANALYSE_DEFIS.md](docs/ANALYSE_DEFIS.md) |
| 3. Matrice sujets/défis · 4. classement · 5. sélection | [docs/STRATEGIE.md](docs/STRATEGIE.md) |
| 6. Trois concepts · 7. concept final | [docs/CONCEPT.md](docs/CONCEPT.md) |
| 8. Architecture | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| 9. Répartition à 5 | [docs/TEAM_ASSIGNMENTS.md](docs/TEAM_ASSIGNMENTS.md) · règles Git : [docs/TEAM_WORKFLOW.md](docs/TEAM_WORKFLOW.md) |
| 10. Planning · 11. risques · 12. checklists | [docs/ROADMAP.md](docs/ROADMAP.md) |
| Mise en place GitHub / Vercel (commandes exactes) | [docs/GITHUB_SETUP.md](docs/GITHUB_SETUP.md) |
| Points techniques en attente | [docs/CHECKLIST_TECHNIQUE.md](docs/CHECKLIST_TECHNIQUE.md) |

## Sources officielles utilisées

- `https://www.nuitdelinfo.com/` (règles du jeu, planning, « 5 défis maximum », orthogonalité des défis) · `/faq/` · `/charte` · `/defis` et les 34 pages `/defis/<id>`.
- PDF : `/materiel_communication/2026/sujets/LaNuitDeLInfo2026-Sujet-1-Musee-2026.pdf`, `…Sujet-2-Explorateur-2018.pdf`, `…Sujet-3-Surfeurs-2020.pdf`.
- README du défi Toyota : `github.com/Haingue/nuitdelinfo2026` (lu en partie).

## Limites de cette analyse

- Les nombres d'équipes par défi sont un **instantané** (835 équipes inscrites au total) ; ils bougeront.
- **Aucun barème** n'est publié pour les trois sujets, ni pour GreenSkill ; nous ne les avons pas inventés.
- Les notes de la matrice et l'« indice » de rareté du podium sont notre jugement, pas des données officielles.
- Pages externes liées par les défis non lues (voir `docs/ANALYSE_DEFIS.md`).
