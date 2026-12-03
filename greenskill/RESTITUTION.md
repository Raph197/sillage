# Restitution GreenSkill : ce que le skill a trouvé, ce qu'il a coûté, ce qu'il rapporte

Nuit de l'Info, 4 décembre 2026. Défi Salvia Développement « GreenSkill ». Le skill : [`.claude/skills/greenskill-analyser/`](../.claude/skills/greenskill-analyser/).

## En bref

Le skill a été lancé sur **trois bibliothèques open source** (PapaParse, turndown, mustache.js) et sur **notre réponse au sujet national** (Sillage). Il a trouvé et corrigé un défaut réel dans trois d'entre elles. Pour mustache.js, il a refusé de toucher au code : le gain était trop faible.

| Projet | Correction | Gain mesuré (sorties identiques) | Coût de l'analyse |
|---|---|---|---|
| **PapaParse** (24,5 M téléchargements npm / semaine) | `concat` à chaque lot → `push` en place (4 lignes) | Flux Node de 1 M lignes : **722 ms → 10 ms**, tas 180 → 31 Mo. 3 M lignes : **6,3 s → 35 ms**, 657 → 106 Mo | 87 787 tokens, 11 appels au modèle |
| **turndown** (17 M / semaine) | test « élément vide » sans recopier tout le texte du sous-arbre | `Node()` sur 10 000 paragraphes : **66 → 45 ms** (×1,5) | 107 847 tokens pour turndown + mustache |
| **mustache.js** (24 M / semaine) | aucune : corrigée, mesurée, **annulée** (gain sous le seuil de 10 %) | — | (même analyse) |
| **Sillage** (sujet national) | un seul formateur de dates au lieu d'un par appel | 1 000 dates : **75,6 → 2,1 ms** (×36) ; 76 tests réussis | 119 852 tokens, 24 appels |

Et la comparaison qui montre ce que le skill change, sur la même consigne et le même fichier (PapaParse) :

| | Sans skill | Avec `greenskill-analyser` |
|---|---|---|
| Tokens (compteur Claude Code) | 121 180 | **87 787** |
| dont travail réel (hors coût fixe d'un agent, 58 747) | 62 433 | **29 040 (−53 %)** |
| Appels d'outils / durée | 17 / 3 min 44 s | **10 / 2 min 4 s** |
| Lignes modifiées dans la bibliothèque | 75 (6 corrections) | **4 (1 correction)** |
| Vérification du code modifié | aucune (« je n'ai pas vérifié la syntaxe ») | `node --check`, tests à lancer indiqués |
| Correction fondée sur une hypothèse non vérifiée | 1 (« équivalent ici car les champs sont des chaînes ») | 0 |
| Défaut principal trouvé | oui | oui |

Sans le skill, Claude trouve aussi le défaut, mais il lit tout le fichier, empile des corrections sans les vérifier et dépense deux fois plus de tokens. Le skill le rend **frugal** (pré-scan, lecture ciblée), **prudent** (une correction par motif mesuré, sorties comparées) et **honnête** (ce qui n'est pas mesuré est dit).

## 1. Méthode

### Le protocole (inspiré du TDD : d'abord le test qui échoue)

1. **Référence sans skill.** Un agent Claude neuf reçoit : « Réduis la consommation de la bibliothèque PapaParse », avec les mêmes contraintes que les autres runs. On note ses tokens, ce qu'il trouve et comment il travaille.
2. **Écriture du skill** pour combler les manques observés : lecture de tout le fichier, aucune vérification, correction fondée sur une hypothèse sur les entrées.
3. **Runs avec skill**, agents neufs, même consigne précédée de `/greenskill-analyser` : PapaParse, puis turndown + mustache.js, puis Sillage.
4. **Contre-vérification par nous** : chaque gain annoncé est relancé sur notre machine avec `scripts/bench.mjs` (tableaux ci-dessous), et les tests de Sillage sont relancés.
5. **Correction du skill** après les runs : l'agent PapaParse n'avait mesuré qu'un chemin d'appel (fichier découpé en lots de 10 Mo) et pas les flux Node (blocs de 64 Kio, bien pire). Le skill demande maintenant de mesurer chaque chemin qui mène au motif.

### Comment les tokens sont comptés

- Chiffre rapporté par Claude Code à la fin de chaque agent (`subagent_tokens`), sur des agents partis de zéro pour qu'aucun contexte ne fausse la comparaison.
- **Coût fixe d'un agent** (consignes système, définitions d'outils) : mesuré avec un agent à qui l'on demande seulement de répondre « OK » : **58 747 tokens**. Le « travail réel » est le total moins ce plancher.
- Le nombre d'appels au modèle (appels d'outils + 1) sert aux estimations d'énergie, car chaque appel relit le contexte.

### Pourquoi les bibliothèques n'ont pas été exécutées

Le code téléchargé depuis GitHub est traité comme non fiable : l'environnement refuse de l'exécuter, et c'est une bonne règle. Les gains sur les bibliothèques sont donc **mesurés sur une copie fidèle du motif** (mêmes structures, mêmes tailles de lots), et le skill impose de l'écrire. Sur Sillage, notre code, la mesure porte sur la vraie fonction, avant et après.

## 2. PapaParse : accumulation quadratique des lots

**Où** : `papaparse.js:501-502`, `ChunkStreamer.parseChunk` ([commit 7fe53c8](https://github.com/mholt/PapaParse/commit/7fe53c8)). Chemin pris par `Papa.parse(fichierOuFlux, { complete })`, sans `step` ni `chunk`, l'usage le plus simple.

```js
this._completeResults.data = this._completeResults.data.concat(results.data);
```

Chaque lot recopie **tous les lots précédents** : coût en O(n²) en temps, et des tableaux temporaires de plus en plus gros pour le ramasse-miettes. Correction (diff complet : [`patches/papaparse-avec-skill.diff`](restitution/patches/papaparse-avec-skill.diff)) : `push` en place, en boucle (un `push(...lot)` ferait déborder la pile sur un lot de 100 000 lignes).

**Repérage** : le scan l'a signalé en M4 (« accumulation par concat réassigné ») et a ramené la lecture de **13 415 à 859 tokens** (zones signalées seulement). Les trois autres candidats du scan ont été écartés par l'agent : une liste fermée de 4 délimiteurs, une fonction appelée une fois, et un faux positif.

**Mesures** (relancées par nous, `node --expose-gc scripts/bench.mjs`, médiane de 3) :

Flux Node (`fs.createReadStream`, blocs de 64 Kio ≈ 2 600 lignes) : [`cas/papaparse-flux-64kio.mjs`](restitution/cas/papaparse-flux-64kio.mjs)

| Lignes | Avant | Après | Facteur | Tas avant | Tas après | Sorties identiques |
|---|---|---|---|---|---|---|
| 100 000 | 5,5 ms | 2,2 ms | ×2,5 | 16,3 Mo | 6,8 Mo | oui |
| 1 000 000 | 722,5 ms | 10,3 ms | ×70 | 180,2 Mo | 31,3 Mo | oui |
| 3 000 000 | 6 291 ms | 34,9 ms | ×180 | 656,9 Mo | 105,7 Mo | oui |

Fichier local (lots de 10 Mo ≈ 100 000 lignes), cas écrit par l'agent : [`cas/papaparse-fichier-10mo.mjs`](restitution/cas/papaparse-fichier-10mo.mjs)

| Lignes | Avant | Après | Facteur | Tas avant | Tas après | Sorties identiques |
|---|---|---|---|---|---|---|
| 1 000 000 (100 Mo) | 12,2 ms | 11,3 ms | ×1,1 | 21,6 Mo | 31,3 Mo | oui |
| 10 000 000 (1 Go) | 1 778 ms | 158 ms | ×11 | 542 Mo | 233 Mo | oui |

Le run **sans skill** avait trouvé le même défaut, plus cinq micro-optimisations (diff de 75 lignes : [`patches/papaparse-sans-skill.diff`](restitution/patches/papaparse-sans-skill.diff)), sans aucune vérification de syntaxe, dont une qui change le résultat si un champ n'est pas une chaîne. Rapports complets : [sans skill](restitution/rapport-papaparse-sans-skill.md), [avec skill](restitution/rapport-papaparse-avec-skill.md).

## 3. turndown et mustache.js : corriger peu, et savoir ne pas corriger

**turndown** (`src/node.js:15`, `isBlank`) : pour savoir si un élément est vide, turndown testait `node.textContent`, qui **recopie tout le texte du sous-arbre**, pour chaque élément de la page. La correction parcourt les nœuds et s'arrête au premier texte non blanc, même résultat (texte et CDATA comptés, commentaires ignorés, comme `textContent`). Diff : [`patches/turndown-avec-skill.diff`](restitution/patches/turndown-avec-skill.diff). Ce défaut **n'était pas dans le scan** : l'agent l'a trouvé en remontant les appelants d'un candidat, comme le demande la procédure.

| Paragraphes | Avant | Après | Facteur | Sorties identiques |
|---|---|---|---|---|
| 100 | 1,4 ms | 1,0 ms | ×1,5 | oui |
| 1 000 | 8,3 ms | 5,1 ms | ×1,6 | oui |
| 10 000 | 66,2 ms | 45,0 ms | ×1,5 | oui |

Cas : [`cas/turndown-isblank.mjs`](restitution/cas/turndown-isblank.mjs) (copie de `Node()` sur un petit DOM simulé, avec des cas limites : espaces seuls, commentaire, `<img>`, cellule vide).

**mustache.js** : l'agent a corrigé la résolution des noms pointés (`mustache.js:403`), l'a mesurée, a trouvé 0 à 10 % de gain à la taille réaliste, et **a annulé**. Notre relance donne environ 20 % ([`cas/mustache-lookup-ecarte.mjs`](restitution/cas/mustache-lookup-ecarte.mjs)) : décision limite, à refaire sur plus de répétitions avant de proposer quoi que ce soit en amont. Le `indentation += ' '` signalé par le scan a été écarté à juste titre : V8 optimise cette concaténation, et ce code ne tourne qu'à la compilation du gabarit, mise en cache. C'est l'inverse du `StringBuilder` en C#, d'où la règle S1 qui distingue les langages.

Rapport complet : [`rapport-turndown-mustache-avec-skill.md`](restitution/rapport-turndown-mustache-avec-skill.md).

## 4. Sillage (sujet national)

Deux corrections avaient été faites au premier passage : regroupement par spot en O(n²), ×40 sur 60 000 sessions, et minuteur qui redessinait tout le formulaire chaque seconde (voir [`exemples/avant-apres.md`](exemples/avant-apres.md)). Ce second passage, avec le nouveau skill, en trouve une troisième :

**`formatLocal`** (`src/features/surfrider/format.js`) : `toLocaleString` avec options construit un nouveau formateur de dates **à chaque appel**, environ 70 µs. Elle est appelée pour chaque ligne du tableau de Data Detective à chaque frappe, et pour les 20 lignes du journal de la Sonde toutes les 2 secondes. Correction : un seul `Intl.DateTimeFormat`, créé une fois, avec un garde pour garder `'Invalid Date'` sur une date invalide.

| Appels | Avant | Après | Facteur | Sorties identiques |
|---|---|---|---|---|
| 1 000 | 75,6 ms | 2,1 ms | ×36 | oui |
| 10 000 | 726,8 ms | 13,1 ms | ×55 | oui |
| 100 000 | 7 666 ms | 316 ms | ×24 | oui |

Entrées : les 310 dates réelles des données de démo, plus une chaîne invalide, `undefined`, `null`, les deux changements d'heure et un suffixe `Z`. Cas : [`cas/sillage-format-C4.mjs`](restitution/cas/sillage-format-C4.mjs). Vérifié par nous : `npm test` (11 fichiers, 76 tests) et `npm run lint` réussis.

**Écarté, avec la raison** : les 18 candidats du scan (lecture ciblée ≈ 4 100 tokens au lieu de 29 600 pour tout `src/`), dont 4 faux positifs dans `analyse.js` (déjà indexé par `Set` et `Map`), des listes fermées de quelques cases, un `await` en boucle voulu (chaîne de sceaux du journal), et le contexte de la Traversée qui redessine chaque seconde (≈ 300 rendus par démo de 5 minutes ; à confirmer au React Profiler avant de scinder le contexte). Rapport : [`rapport-sillage-avec-skill.md`](restitution/rapport-sillage-avec-skill.md).

## 5. Coût en tokens contre gain : est-ce rentable ?

### Hypothèses (annoncées comme telles)

| Grandeur | Valeur retenue | Source |
|---|---|---|
| Énergie d'un appel au modèle, **hypothèse basse** | 0,24 Wh | Médiane d'une requête texte Gemini, mai 2025 (Google, [arXiv 2508.15734](https://arxiv.org/abs/2508.15734)) |
| **Hypothèse haute** | 40 Wh pour lire une fois ~100 000 tokens sans cache, puis 2,5 Wh par appel | Epoch AI, 7 février 2025 ([article](https://epoch.ai/gradient-updates/how-much-energy-does-chatgpt-use)) : 0,3 Wh par requête typique, 2,5 Wh à 10 000 tokens d'entrée, ~40 Wh à 100 000 |
| Puissance d'un cœur de processeur occupé | 10 W | ordre de grandeur, hypothèse |

Nos runs ont 60 000 à 120 000 tokens de contexte et 11 à 24 appels, d'où un coût d'analyse de **2,6 à 100 Wh selon l'hypothèse**. L'écart est grand ; c'est l'état actuel des connaissances publiques, et Mistral résume aussi sa propre analyse de cycle de vie comme une estimation grossière ([Mistral, juillet 2025](https://mistral.ai/news/our-contribution-to-a-global-environmental-standard-for-ai)).

### Seuil de rentabilité

Seuil = énergie de l'analyse ÷ énergie économisée par exécution (temps CPU évité × 10 W).

| Correction | CPU évité par exécution | Énergie de l'analyse (basse – haute) | Rentable après |
|---|---|---|---|
| PapaParse, flux de 1 M lignes | 712 ms → 2,0 mWh | 2,6 – 67,5 Wh | **1 300 à 34 000 parses** |
| PapaParse, fichier de 1 Go | 1 620 ms → 4,5 mWh | 2,6 – 67,5 Wh | 580 à 15 000 parses |
| turndown, page de 10 000 paragraphes | 21 ms → 0,06 mWh | 4,1 – 82,5 Wh | 70 000 à 1,4 M conversions |
| Sillage, un rendu de Data Detective | 1,5 ms → 0,004 mWh | 5,8 – 100 Wh | 1,4 M à 23 M rendus |

**Lecture** :
- **Bibliothèques très utilisées : rentable.** PapaParse est téléchargé 24,5 millions de fois par semaine. Quelques dizaines de milliers de gros fichiers analysés dans le monde remboursent l'analyse, même dans l'hypothèse haute, à condition que la correction soit intégrée en amont. C'est là qu'un skill d'éco-conception a le plus d'effet.
- **Notre application de démo : pas rentable à notre échelle**, et le rapport du skill le dit lui-même. La correction est gardée parce qu'elle tient en une ligne, sans risque et couverte par les tests, mais elle ne rembourse pas les tokens tant que le site n'a pas des milliers d'utilisateurs.
- **Le skill réduit lui-même le coût** : sur PapaParse, −33 000 tokens et −7 appels par rapport à Claude sans skill, soit 1,7 à 17 Wh évités par analyse, avant même de compter le gain du code.

## 6. Limites

- Gains des bibliothèques mesurés sur des copies du motif, pas sur la bibliothèque complète. Leurs suites de tests n'ont pas été lancées : à faire dans un environnement de confiance avant toute proposition en amont (`npm ci && npm test`).
- Un run par configuration : les tokens varient d'un run à l'autre. Les écarts mesurés (−53 % de travail réel, 4 lignes contre 75) sont nets, mais ce n'est pas une statistique.
- Le scan est une recherche par expressions régulières : il rate ce qui demande de suivre les appels (cas turndown), et il signale des faux positifs que l'IA doit écarter.
- Temps CPU ≠ énergie : les conversions de la section 5 dépendent d'hypothèses sourcées mais très incertaines.

## Reproduire

```powershell
npm test
node .claude/skills/greenskill-analyser/scripts/scan.mjs src
node --expose-gc .claude/skills/greenskill-analyser/scripts/bench.mjs greenskill/restitution/cas/papaparse-flux-64kio.mjs
node --expose-gc .claude/skills/greenskill-analyser/scripts/bench.mjs greenskill/restitution/cas/sillage-format-C4.mjs
```

Versions analysées : PapaParse `7fe53c8`, turndown `b86e2b1`, mustache.js `972fd2b` (clones du 4 décembre 2026). Machine : PC Windows 11 de l'équipe, Node 24.
