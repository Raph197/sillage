---
name: greenskill-analyser
description: Détecte et corrige le code qui consomme trop (mémoire, CPU, entrées/sorties : réseau, disque, stockage) dans un projet JavaScript/React. À utiliser quand l'utilisateur demande « réduis la consommation de… », « optimise l'empreinte de… », « pourquoi c'est lent ou gourmand », ou lance /greenskill-analyser sur un fichier, un dossier ou tout le projet.
---

# GreenSkill : analyser et réduire la consommation du code

Objectif : trouver dans le code **ce qui consomme sans nécessité**, le corriger **sans changer le comportement**, et **le prouver par une mesure**. Une économie non mesurée n'est pas annoncée.

## Procédure

1. **Cadrer.** Prendre la cible demandée (fichier, dossier, fonction). Sans cible : `src/` et `api/`. Lire les fichiers avant de juger.
2. **Détecter** avec `references/regles.md` (liste numérotée M = mémoire, C = CPU, E = entrées/sorties). Ne signaler une règle que si le motif est **réellement présent** dans le code lu, avec fichier et ligne. Aucune règle « au cas où ».
3. **Trier** par gain probable : un défaut dans une boucle ou une fonction appelée à chaque rendu passe avant un défaut exécuté une fois. Écarter ce qui est négligeable (moins de 100 éléments, appelé une seule fois) : le dire, ne pas le corriger.
4. **Mesurer avant.** Pour chaque correction retenue, écrire un petit script jetable (Node) qui exerce la fonction avec une charge réaliste puis grande (×10, ×100) et note le temps (`performance.now()`), la mémoire (`process.memoryUsage().heapUsed`) ou le nombre d'appels réseau/stockage. Garder le résultat.
5. **Corriger au plus petit.** Modifier le moins de lignes possible. Interdit : changer les résultats, supprimer une validation, une gestion d'erreur ou un nettoyage (`removeEventListener`, `clearInterval`) pour gagner du temps.
6. **Mesurer après**, avec le même script et la même charge. Vérifier que **les sorties sont identiques** (comparer les résultats, pas seulement les temps). Lancer les tests du projet (`npm test`, `npm run lint`).
7. **Rendre compte** au format ci-dessous. Si le gain mesuré est nul ou négatif, annuler la modification et le dire.

## Format du rapport

Un tableau, une ligne par défaut corrigé :

| Règle | Où | Problème | Correction | Avant | Après |
|---|---|---|---|---|---|

Puis trois lignes : ce qui a été **écarté** (et pourquoi), ce qui n'a **pas été mesuré**, les tests lancés et leur résultat.

## Limites à annoncer

- Une mesure sur une machine n'est pas un gain d'énergie : elle indique un ordre de grandeur de travail évité (temps CPU, octets, requêtes), pas des kilowattheures.
- Si l'environnement ne permet pas de mesurer (pas de Node, charge impossible à simuler), dire « non mesuré » et proposer le script au lieu d'inventer un chiffre.
- Ne jamais présenter une règle comme un critère officiel d'un concours ou d'un label : ce sont des règles de bon sens d'ingénierie.
