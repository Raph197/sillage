# GreenSkill (défi Salvia Développement) : skill `greenskill-analyser`

Skill Claude qui **détecte et corrige le code qui consomme trop** (mémoire, CPU, entrées/sorties), puis **prouve le gain par une mesure** et **chiffre ce que l'analyse a coûté en tokens**.

- Le skill : [`.claude/skills/greenskill-analyser/`](../.claude/skills/greenskill-analyser/)
- La restitution (projets open source, tokens contre gain) : [`RESTITUTION.md`](RESTITUTION.md)
- Le skill appliqué à notre réponse au sujet national (Sillage) : [`exemples/avant-apres.md`](exemples/avant-apres.md)

## Installer

Le skill est déjà installé dans ce dépôt : `.claude/skills/greenskill-analyser/` est versionné, donc Claude Code le charge dès qu'on ouvre le projet. Pour l'utiliser dans un autre projet :

```powershell
Copy-Item -Recurse .claude\skills\greenskill-analyser $HOME\.claude\skills\greenskill-analyser
```

Seul prérequis : Node.js 18 ou plus récent (scripts sans aucune dépendance).

## Déclencher

- En langage naturel : « réduis la consommation de `src/features/surfrider` », « rends ce code plus sobre », « pourquoi cette page est gourmande ? ».
- Par commande : `/greenskill-analyser src/` (ou un fichier).

## Ce qu'il contient

| Fichier | Rôle |
|---|---|
| `SKILL.md` | La procédure : cadrer, pré-scanner, lire peu, qualifier, mesurer avant/après, corriger au plus petit, vérifier, rapporter (avec coût en tokens et rentabilité) |
| `references/regles.md` | 25 règles numérotées (M mémoire, C CPU, E entrées/sorties, S chaînes) pour JS/React, C#, Java, Python, chacune avec le cas où **ne pas** corriger |
| `scripts/scan.mjs` | Pré-scan sans dépendance : liste les lignes candidates et estime les tokens de lecture (tout lire contre zones signalées) |
| `scripts/bench.mjs` | Mesure avant/après sur les mêmes entrées ; **refuse le gain si les sorties diffèrent** ; sort le tableau du rapport |

Tests : `tests/greenskill-scan.test.js` (scan sur JS, C#, Python ; refus d'un bench aux sorties différentes), lancés par `npm test`.

## Pourquoi un pré-scan

Un skill d'éco-conception qui fait lire 2 000 lignes à l'IA pour trouver 3 motifs dépense plus qu'il n'économise. Le scan est une recherche par expressions régulières, sans coût en tokens : l'IA ne lit ensuite que ±15 lignes autour de chaque candidat. Sur `papaparse.js` (1 891 lignes) : environ 13 400 tokens pour tout lire contre 860 pour les zones signalées.

## Ce que ce skill ne prétend pas

- Un candidat du scan n'est pas un défaut : l'IA le qualifie en lisant le code, et en écarte la plupart.
- Un temps mesuré indique un travail évité, pas des kilowattheures ; les conversions en énergie de la restitution sont des hypothèses sourcées et annoncées comme telles.
- Le concours ne publie pas de grille pour ce défi : les règles sont des règles d'ingénierie, pas un référentiel officiel.
