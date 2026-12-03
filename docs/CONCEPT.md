# Concepts de site (sujet recommandé : Surfeurs 2020)

Objectif commun à tous les concepts : un surfeur sort de l'eau, ouvre l'app et **en 20 secondes** a raconté sa session (lieu, durée, ce qu'il a vu, produits utilisés) ; Surfrider reçoit des données exploitables ; le surfeur reçoit quelque chose en retour qui lui donne envie de recommencer.
Interdits : succession de cartes, dashboard générique, animation décorative, gadget.

## Concept A — SILLAGE : l'affiche de ta saison

- **Pitch** : chaque session laisse un sillage. Au fil des sessions, l'app compose **une affiche** de la saison ; les pollutions observées y bavent comme des taches d'encre. Surfrider voit **l'affiche collective** de tous les sillages.
- **Univers graphique** : *riso* (impression à 2 encres) : papier crème, bleu outremer et corail fluo en surimpression (`mix-blend-mode: multiply`), grain, énormes titres condensés + une mono pour les données. Pas d'ombres portées ni de dégradés.
- **Parcours** : accueil = « Conditions maintenant » du spot (houle, période, vent, marée) en grandes valeurs typographiques + un seul bouton **« Je vais à l'eau »** → mode session (chrono qui continue hors-ligne) → **débrief en 20 s** : cinq pastilles à toucher (déchets, mousse, odeur, couleur de l'eau, bateaux), curseur de fréquentation, produits utilisés en cases → l'affiche s'enrichit sous les yeux → partager.
- **Fonctionnalités** : agrégation des conditions (API marine), journal de sessions, affiche générée en SVG à partir des données (durée → longueur du sillage, houle → amplitude, pollution → taches), espace Surfrider (affiche collective, tableau, export CSV), bouée-capteur simulée, mode Traversée hors-ligne.
- **Interactions originales** : l'affiche **se dessine** à chaque débrief ; on peut **toucher une tache** pour remonter à la session d'origine (c'est aussi le point d'entrée de Data Detective : « d'où vient ce chiffre ? »).
- **Défis** : Data Detective, Conforme, Ctrl+Alt+Lab, Getlink, GreenSkill (+ remplaçants MCP, Bug dans la matrice).
- **Difficultés** : génération SVG propre (≈ 150 lignes, faisable), bonne lisibilité du corail (réservé aux aplats, jamais au texte), espace Surfrider qui ne doit pas redevenir un dashboard.

## Concept B — CARNET DE TERRAIN : devenir sentinelle

- **Pitch** : le surfeur n'est pas un utilisateur, c'est **une sentinelle** ; l'app est un carnet de naturaliste. Chaque observation est une **planche** à collectionner dans un atlas du littoral.
- **Univers graphique** : papier kraft, tampons, annotations manuscrites, planches de spécimens (macrodéchets, mousse, algues, trace d'hydrocarbure) en traits.
- **Parcours** : accueil = planche du jour ; session ; débrief = on « épingle » des spécimens sur la planche ; atlas = collection par spot ; espace Surfrider = « atlas collectif ».
- **Fonctionnalités** : mêmes données, collection, niveaux de sentinelle.
- **Interactions originales** : tamponner, épingler.
- **Défis** : mêmes que A.
- **Difficultés** : **illustrations** : 15-20 planches à produire (aucun designer dans l'équipe) ; sans Brandak, c'est le poste le plus lent. Risque de ressembler à un jeu de collection gadget.

## Concept C — ÉCHO : le radar

- **Pitch** : l'app est un sonar ; chaque session est un « ping », les pollutions des échos rouges. Un balayage radial remonte le temps de la saison.
- **Univers graphique** : noir profond, cyan phosphorescent, mono partout.
- **Parcours** : radar = accueil ; ping = session ; replay = balayage.
- **Fonctionnalités** : mêmes données.
- **Interactions originales** : balayage temporel.
- **Défis** : Ctrl+Alt+Lab (très naturel), Data Detective.
- **Difficultés** : canvas/animation continue (mémoire, GreenSkill), lisibilité faible en plein soleil sur une plage (contexte d'usage réel contredit le thème sombre), risque « dashboard cool » : c'est exactement ce que nous voulons éviter.

## Choix : **Concept A, SILLAGE**

| Critère | A Sillage | B Carnet | C Écho |
|---|---|---|---|
| Identité mémorable | 5 | 4 | 3 |
| Faisable par 5 débutants | 4 | 2 (illustrations) | 3 |
| Lisible en extérieur (usage réel) | 5 (clair, fort contraste) | 4 | 1 |
| Pas un dashboard | 5 | 4 | 2 |
| Défis servis | 5 | 5 | 3 |
| Accessibilité | 4 (contrastes à tenir) | 3 | 3 |

Raison décisive : **la visualisation est déjà le produit** (l'affiche), donc on n'a pas à ajouter un « écran de stats » ; et la même affiche sert de **preuve visuelle pour Data Detective** (cliquer une tache = remonter à la donnée).

## Réexamen de l'idée « Musée, objets dont l'état dépend de la fiabilité des sources »

- **Force** : mécanique claire (source fiable → restauration ; info incertaine → enquête), qui parle à Data Detective, Info ou intox, Bug dans la matrice.
- **Faiblesse pour nous** : (1) charge éditoriale (≥ 10 objets cohérents) ; (2) aucun critère public pour le sujet ; (3) lien artificiel avec Conforme et Ctrl+Alt+Lab ; (4) beaucoup d'équipes feront un musée.
- **Ce qu'on en garde** : l'idée « on peut remonter à la source d'un chiffre et en décider » est devenue notre bloc Data Detective.

## Direction artistique de SILLAGE (cahier des charges pour P2)

- **Palette** : papier `#F4EFE4` · encre bleue `#1F3AFF` · corail `#FF5B49` (aplats seulement) · noir `#14110F`. Vérifier le contraste de chaque paire de texte (≥ 4,5:1) avant usage.
- **Typographies** : **auto-hébergées** (pas de Google Fonts : Conforme). Famille d'affichage condensée lourde et une mono, toutes deux libres (SIL OFL), installées via paquets `@fontsource-variable/*`. Choix exact fixé par P2 ≤ 19h15.
- **Règles** : aucune ombre ; arrondis proches de zéro ; données en grand ; une seule action principale par écran ; zones de toucher ≥ 44 px (mains mouillées, soleil).
- **Mouvement** : l'affiche se dessine, la mer monte avec la marée ; tout est désactivé avec `prefers-reduced-motion`.
- **Ton éditorial** : direct, sans jargon marketing, 2ᵉ personne.
