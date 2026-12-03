# GreenSkill : PapaParse (papaparse.js)

Code tiers non fiable : aucun fichier du dépôt n'a été exécuté (seulement `node --check`). Gains **mesurés sur le motif recopié** (`bench-skill/cas-M4.mjs`), pas sur la bibliothèque elle-même.

| Règle | Où (fichier:ligne) | Problème | Correction | Taille | Avant | Après | Sorties identiques |
|---|---|---|---|---|---|---|---|
| M4 | papaparse.js:501-502 (`ChunkStreamer.parseChunk`) | Sans `step` ni `chunk`, chaque lot fait `data = data.concat(results.data)` (idem `errors`) : tous les lots précédents sont recopiés à chaque lot, O(n²) en temps et mémoire temporaire sur les gros fichiers | `push` en place dans `_completeResults.data` / `.errors` (boucle, pas `push.apply`, pour éviter le débordement de pile sur les lots de 100 000 lignes) | 1 M lignes (100 Mo, 10 lots de 10 Mo) | 14,1 ms ; tas 21,6 Mo | 10,3 ms (−27 %) ; tas 31,3 Mo | oui |
| M4 | idem | idem | idem | 10 M lignes (1 Go, 100 lots) | 1 763,8 ms ; tas 392 Mo | 129,6 ms (×13,6) ; tas 233,3 Mo | oui |

Motif recopié : lots de 100 000 lignes (`Papa.LocalChunkSize` = 10 Mo, lignes d'environ 100 octets), mêmes structures `{ data, errors, meta }`. Taille ×100 (10 Go) non lancée : elle ne tient pas en mémoire. À 100 Mo, le tas mesuré après est plus haut avec `push` (marge de capacité du tableau) ; à 1 Go il baisse de 40 %.

- **Écarté** : C1 L260 (`BAD_DELIMITERS.filter` dans `unpackConfig`) : exécuté une fois par appel d'`unparse`, hors chemin chaud. C1 L408 (`hasAny`, appelé par champ dans `unparse`) : la collection est fermée et petite (4 délimiteurs interdits). C1 L1153 (`_results.data.filter` pour `skipEmptyLines`) : faux positif, c'est un seul passage linéaire par lot, pas une recherche imbriquée. Hors scan : `[...splitChunk.slice(n)]` L447 fait une copie de trop mais seulement sur le premier lot.
- **Non mesuré** : le gain de bout en bout sur `Papa.parse(fichier, { complete })` avec la vraie bibliothèque (interdit ici : code non fiable). Script à lancer dans un environnement de confiance : parser un CSV de 1 Go avec `papaparse.orig.js` puis avec `papaparse.js`, avec seulement `complete`, et comparer le temps et `process.memoryUsage()`.
- **Vérifications** : `node --check papaparse.js` OK. Tests du dépôt non lancés. À lancer dans un environnement de confiance : `npm install && npm run test-node` (mocha `tests/node-tests.js tests/test-cases.js`), puis `npm run lint`. `papaparse.min.js` n'a pas été régénéré (`grunt` du dépôt).
- **Coût de l'analyse** : lecture estimée par le scan ≈ 859 tokens pour les zones signalées (le fichier entier aurait coûté ≈ 13 415 tokens), plus SKILL.md, regles.md (2 lignes) et bench.mjs.
- **Rentabilité** : gain d'environ 4 ms par fichier de 100 Mo, et d'environ 1,6 s plus 160 Mo de tas par fichier de 1 Go, à chaque parse sans callback `step`/`chunk`. PapaParse est une bibliothèque très répandue (chiffre d'usage non vérifié ici) : même un petit nombre de gros fichiers rembourse vite une analyse de quelques milliers de tokens. Ce sont des temps CPU évités ; les convertir en énergie serait une hypothèse.
