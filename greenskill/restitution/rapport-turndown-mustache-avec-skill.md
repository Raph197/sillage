# GreenSkill : turndown et mustache.js

Le code des deux dépôts est tiers et non fiable, donc je ne l'ai pas exécuté. Les gains viennent du **motif recopié** dans `bench-skill-2/`, pas des bibliothèques elles-mêmes.

**Résultat : 1 correction dans turndown, aucune dans mustache.js.**

| Règle | Où (fichier:ligne) | Problème | Correction | Taille | Avant | Après | Sorties identiques |
|---|---|---|---|---|---|---|---|
| C1 (travail répété par élément) | turndown/src/node.js:15 (`isBlank`) | `Node()` est appelé sur chaque nœud, parents avant enfants. Pour chaque élément, `/^\s*$/i.test(node.textContent)` construisait tout le texte du sous-arbre. Sur toute la page, le coût était O(nœuds × profondeur), avec une grande chaîne temporaire par bloc. | Nouvelle fonction `isWhitespaceOnly(node)`. Elle parcourt les nœuds texte (types 3 et 4) et les éléments, et s'arrête au premier texte non blanc. Elle donne le même résultat, car une concaténation est entièrement blanche seulement si chaque morceau l'est. Les nœuds qui ne sont pas des éléments gardent l'ancien test. | 100 / 1 000 / 10 000 paragraphes | 1,4 / 8,2 / 66,6 ms | 1,0 / 5,8 / 45,3 ms (×1,4 à ×1,5) | oui (bench, 21 répétitions) |

Ce qui a été mesuré : le `Node()` complet de turndown recopié (`isBlock`, `isBlank`, `flankingWhitespace`), sur un mini-DOM dont `textContent` concatène le sous-arbre à chaque accès, comme domino et les navigateurs. Le document de test contient aussi des cas limites : `<p>  </p>`, un `<div>` avec seulement des espaces et un commentaire, `<div><img></div>`, `<td>` vide, et des liens. La colonne mémoire du bench n'est pas fiable ici : elle mesure un écart de tas qui dépend du moment où le ramasse-miettes passe.

- **Écarté :**
  - **turndown `utilities.js:76` `has()`** : appelé seulement quand le nœud est déjà blanc (le `&&` s'arrête avant), donc sur de petits sous-arbres. Hors chemin chaud.
  - **turndown `utilities.js:70` `is()`** (`indexOf` sur 50 noms) : liste fixe et petite.
  - **turndown `commonmark-rules.js:240`** : `matches` contient les suites de backticks d'un seul `<code>` en ligne, donc très peu d'éléments.
  - **mustache `mustache.js:169`** `indentation += ' '` : le parse est mis en cache par gabarit (`templateCache`), donc hors chemin chaud du rendu, et V8 optimise ce `+=`.
  - **mustache `mustache.js:403`** (`name.indexOf('.')` et `name.split('.')` recalculés à chaque niveau de contexte dans `lookup`) : je l'ai mesuré après avoir sorti ces calculs de la boucle. Gain ×1,0 à ×1,1 à la taille réaliste (1 000 recherches), et seulement ×1,1 à ×1,2 à ×100. Sous le seuil de 10 %, donc annulé.
- **Non mesuré :**
  - **Gain sur une conversion turndown complète** (analyse du HTML, règles, échappement) : il serait plus faible que sur `Node()` seul. Script proposé dans un environnement de confiance : `node bench/...` du dépôt, ou `turndownService.turndown(html)` sur une grande page, avant et après.
  - **turndown `flankingWhitespace`** : il lit encore `textContent` sur les éléments en ligne, et `escapeMarkdown` fait 13 passages de regex par nœud texte. Le scan ne les a pas signalés et je ne les ai pas mesurés.
- **Vérifications :**
  - `node --check turndown/src/node.js` : OK.
  - Fins de ligne CRLF d'origine conservées.
  - Le code inséré est identique, caractère pour caractère, à celui du bench (vérifié par comparaison).
  - Tests et lint non lancés (code non fiable). À lancer dans un environnement de confiance : `cd turndown && npm ci && npm test`. Cette commande lance le build, `standard` sur `src/` et les tests internes et turndown.
- **Coût de l'analyse :** le scan estimait la lecture des zones à environ 435 + 448 tokens, contre environ 6 900 + 6 100 pour tout lire. J'ai lu en plus `node.js` (76 lignes), `utilities.js` (102 lignes) et environ 120 lignes de `turndown.js` et `mustache.js` pour suivre les appelants. Tokens réels de la session : non affichés par l'outil.
- **Rentabilité :** turndown est très utilisé (environ un million de téléchargements par semaine sur npm, ordre de grandeur). Environ 20 ms évitées par conversion de 10 000 paragraphes sur le motif, et environ 2 ms sur une page de 1 000. L'analyse est payée après quelques milliers de conversions de pages longues. Sur mustache, rien n'a été corrigé, donc rien à amortir.
