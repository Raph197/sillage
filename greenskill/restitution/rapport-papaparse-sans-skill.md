# PapaParse : réduction de la consommation (mémoire, CPU, E/S)

Cible : `oss/papa-baseline/papaparse.js` (v5.7.1, commit 7fe53c8). Les numéros de ligne sont ceux du fichier d'origine.
Je n'ai pas exécuté le code du dépôt. Pour chaque correctif, j'ai recopié le motif d'origine et sa version corrigée dans `bench-baseline/bench.js` (`node --expose-gc bench.js`). Le script vérifie aussi que les deux versions donnent des sorties identiques, y compris sur des cas limites.
Entrée de mesure : 400 000 lignes x 10 colonnes, soit 37 Mo de CSV sans guillemets. Je donne le meilleur temps sur 3 à 5 passes. Le pic de tas est approximatif, mesuré avec `heapUsed`.

## Problèmes trouvés et corrigés

| # | Emplacement | Problème | Correction | Avant → Après |
|---|---|---|---|---|
| A | papaparse.js:1426 (`Parser.parse`, mode rapide) | `input.split(newline)` découpe **toute** l'entrée en tableau de lignes, même avec `preview`. `guessDelimiter` (l.1288) appelle ce chemin **6 fois** avec `preview: 10` dès que `delimiter` n'est pas fourni, ce qui est le cas par défaut. On découpe donc 6 fois tout le fichier pour lire 10 lignes. | Parcours ligne par ligne avec `indexOf` : on s'arrête dès que `preview` est atteint et on ne garde aucun tableau de toutes les lignes. | Détection du délimiteur : **57,8 ms / ~113 Mo → ~0 ms / ~0 Mo**. Parse complet : 200 → 169 ms (-15 %), pic 187 → 175 Mo |
| B | papaparse.js:1110-1126 (`guessLineEndings`) | Deux `split` (`\r` puis `\n`) sur un échantillon qui peut atteindre 1 Mo, uniquement pour compter des occurrences. | Comptage avec `indexOf` (premier `\r`, premier `\n`, nombre de `\r` et de `\r\n`). | 50 appels sur 1 Mo CRLF : **23,6 → 6,5 ms (-72 %)**, ~50 Mo de déchets en moins |
| C | papaparse.js:446-447 (`skipFirstNLines`) | `split` de tout le premier chunk, qui est l'entrée entière pour une chaîne, puis spread inutile `[...]`, puis `join` : trois copies complètes pour retirer N lignes. | On saute la N-ième fin de ligne avec `indexOf`, puis un seul `substring`. | Entrée de 37 Mo : **21 ms / ~68 Mo → ~0 ms / ~0 Mo** |
| D | papaparse.js:501-502 (`parseChunk`, sans `step`/`chunk`) | `data = data.concat(results.data)` à chaque chunk recopie tout ce qui a déjà été accumulé : coût **quadratique**. Cela touche les flux Node lus avec seulement `complete`. | `push` en place (helper `pushAll`, pour éviter la limite d'arguments de `push.apply`). | 400 chunks x 1000 lignes : **176,6 → 6,5 ms (x27)**, pic 67 → 13 Mo |
| F | papaparse.js:335 (`unparse` / `serialize`) | `Object.keys(row).length === 0` alloue le tableau de toutes les clés de **chaque ligne**, uniquement pour tester si elle est vide. | Helper `hasNoOwnKeys` : un `for..in` avec `hasOwnProperty` qui s'arrête à la première clé (même sémantique que `Object.keys`). | 1 M de tests : 18,5 → 12,5 ms (-32 %), ~58 Mo de déchets en moins |
| G | papaparse.js:1130 (`testEmptyLine`, `skipEmptyLines: 'greedy'`) | `row.join('').trim()` construit une chaîne par ligne. | Arrêt au premier champ qui contient `/\S/`. C'est équivalent ici parce que les champs du parseur sont des chaînes, et `\s` couvre le même ensemble de caractères que `trim`. | 400k lignes : **56,1 → 15,1 ms (-73 %)** |

## Constatés mais non corrigés

- papaparse.js:1264 : `_results.data.map(processRow)` alloue un second tableau. J'ai mesuré un remplacement en place : aucun gain (240 ms et ~225 Mo dans les deux cas), donc je ne l'ai pas appliqué.
- papaparse.js:338 : le test greedy de `unparse` utilise aussi `join('').trim()`, mais ses valeurs peuvent être `null`, des nombres ou des objets. `/\S/` changerait alors le résultat, donc je n'y ai pas touché.
- papaparse.js:1048 : `copy(_config)` fait une copie profonde de la config à chaque chunk. Le coût est faible tant que la config est petite.
- papaparse.js:768 : `StringStreamer.prototype = Object.create(StringStreamer.prototype)` devrait hériter de `ChunkStreamer.prototype`. C'est un bug de correction, pas de consommation, donc hors périmètre.

## Fichiers modifiés

- `oss/papa-baseline/papaparse.js` : les 6 correctifs ci-dessus, plus 2 petits helpers (`hasNoOwnKeys`, `pushAll`).
- `bench-baseline/bench.js` : les mesures et les vérifications d'équivalence.

## Limites

- `papaparse.min.js` n'a pas été régénéré : il faudrait lancer le build Grunt, ce qui exécuterait le dépôt.
- Les tests du dépôt n'ont pas été lancés, conformément à la consigne. L'équivalence repose sur la recopie des motifs dans `bench.js`, pas sur le fichier modifié lui-même. Il faut lancer `npm test` dans un environnement de confiance avant d'intégrer.
