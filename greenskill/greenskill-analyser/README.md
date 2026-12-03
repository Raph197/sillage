# GreenSkill : skill `greenskill-analyser`

Skill d'IA (au sens Claude Code : un dossier avec un `SKILL.md`) qui détecte et corrige le code sur-consommateur en mémoire, CPU et entrées/sorties, puis prouve le gain par une mesure.

## Installer

Copier le dossier `greenskill-analyser` (ce dossier, avec `SKILL.md` et `references/`) dans `.claude/skills/` du projet à analyser, ou dans `~/.claude/skills/` pour tous vos projets. Il n'est pas versionné dans `.claude/skills/` ici car Git y ignore le contenu.

```powershell
Copy-Item -Recurse greenskill\greenskill-analyser .claude\skills\greenskill-analyser
```

## Utiliser

- En langage naturel : « réduis la consommation de `src/features/surfrider` », « pourquoi cette page est gourmande ? ».
- Par commande : `/greenskill-analyser src/` (ou un fichier).

## Contenu

- `SKILL.md` : la procédure (cadrer, détecter, trier, mesurer avant, corriger, mesurer après, rapporter).
- `references/regles.md` : 15 règles numérotées (M mémoire, C CPU, E entrées/sorties), chacune avec son motif, son coût, sa correction et le cas où **ne pas** la corriger.
- `exemples/avant-apres.md` : le skill appliqué au code de Sillage, avec chiffres mesurés (60 000 sessions : 3 115 ms → 78 ms).

## Ce que ce skill ne prétend pas

Les mesures de temps indiquent un travail évité, pas des kilowattheures. Le concours ne publie pas de critères pour ce défi : les règles ici sont des règles d'ingénierie, pas une grille officielle.
