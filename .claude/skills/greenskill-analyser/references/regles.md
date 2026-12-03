# Règles de détection

Chaque règle : **motif à chercher**, **pourquoi ça coûte**, **correction type**, **ne pas corriger si**. Les règles M, C et E visent JavaScript / React ; la section « Autres langages » couvre C#, Java et Python. `scan.mjs` repère automatiquement M1, M4, C1, C4, C5, C6, C7, C8, S1, E1, E2, E3 et E7 ; C2, C3, E4, E5 et E6 demandent de lire le code.

## Mémoire (M)

| # | Motif | Pourquoi | Correction | Ne pas corriger si |
|---|---|---|---|---|
| M1 | `setInterval`, `addEventListener`, `subscribe` sans nettoyage au démontage (`useEffect` sans `return`) | Le composant disparaît, la fonction et tout ce qu'elle capture restent en mémoire et continuent de travailler | Renvoyer `() => clearInterval(id)` / `removeEventListener` | L'écouteur doit vivre autant que la page (module racine) |
| M2 | Tableau ou `Map` qui grossit à chaque événement sans borne (journal, historique, cache) | Croissance sans limite | Limiter (`slice(-N)`), purger, ou utiliser une structure à taille fixe | Le volume est borné par construction (liste fermée) |
| M3 | Lecture complète d'un gros fichier ou d'un gros JSON pour n'en utiliser qu'une partie | Tout est chargé en mémoire | Filtrer à la source, lire par morceaux, ne charger que les champs utiles | Le fichier fait moins de quelques Ko |
| M4 | Copie d'un tableau à chaque tour de boucle (`[...acc, x]`, `acc.concat(x)`, `{...acc, [k]: v}` dans un `reduce`) | Chaque tour recopie tout : mémoire temporaire et temps en O(n²) | `push` sur un tableau local, objet muté localement | La copie est voulue (immutabilité exigée en dehors de la fonction) |

## CPU (C)

| # | Motif | Pourquoi | Correction | Ne pas corriger si |
|---|---|---|---|---|
| C1 | Boucle imbriquée sur la même collection (`for`/`find`/`filter`/`includes` dans une boucle) | Temps en O(n²) | Construire une `Map` ou un `Set` d'index une fois | Collection de moins de ~100 éléments |
| C2 | Calcul coûteux refait à chaque rendu React (tri, filtre, agrégation dans le corps du composant) | Refait même quand les données n'ont pas changé | `useMemo` avec les bonnes dépendances, ou calcul hors du composant | Le calcul est instantané |
| C3 | État qui change à haute fréquence (minuteur, souris, défilement) tenu dans un composant parent volumineux | Tout l'arbre se redessine à chaque tick | Descendre l'état dans un petit composant enfant | Le parent est déjà petit |
| C4 | `JSON.parse(JSON.stringify(x))` pour copier, `new RegExp` ou `new Date` reconstruits dans une boucle | Travail répété pour le même résultat | `structuredClone`, constante hors de la boucle | Appelé une fois |
| C5 | Animation ou minuterie qui tourne quand l'onglet est caché ou la page en pause | CPU brûlé pour rien | `visibilitychange`, `requestAnimationFrame`, arrêt en pause | La mesure doit continuer en arrière-plan |
| C6 | `shift()`, `unshift()`, `splice(0, …)` dans une boucle sur un grand tableau | Chaque appel décale tout le tableau : O(n) par tour | Parcourir avec un index, ou inverser puis `pop()` | File de quelques éléments |

## Entrées/sorties (E)

| # | Motif | Pourquoi | Correction | Ne pas corriger si |
|---|---|---|---|---|
| E1 | Même requête réseau répétée sans cache (`fetch` dans un effet qui se relance, appel à chaque rendu) | Octets et énergie réseau inutiles | Cache mémoire par clé, en-têtes `Cache-Control` côté serveur, annuler les requêtes obsolètes | La donnée doit être fraîche à chaque fois |
| E2 | Une requête par élément (`await` dans une boucle, N+1) | N allers-retours au lieu d'un | Requête groupée, `Promise.all` quand c'est indépendant | L'API ne propose pas de lot |
| E3 | `localStorage.getItem` / `JSON.parse` répétés dans une boucle ou à chaque rendu | Lecture synchrone et décodage répétés | Lire une fois, garder en variable ou en état | Une seule lecture au montage |
| E4 | `localStorage.setItem` à chaque frappe de touche | Écritures synchrones en rafale | Écrire à la fin de la saisie ou avec un délai (debounce) | Donnée critique à ne jamais perdre |
| E5 | Images ou polices lourdes chargées pour un petit usage (PNG plein écran, 8 graisses, police entière) | Octets transférés et décodés | Format adapté (SVG, WebP), sous-ensemble de caractères, graisses utiles seulement | Le visuel l'exige |
| E6 | Données renvoyées en entier alors que l'écran n'en montre qu'une page | Transfert et analyse de ce qui n'est pas affiché | Pagination, champs demandés (`fields`/`current=`) | Le jeu complet est petit |

## Autres langages (C#, Java, Python)

| # | Langage | Motif | Pourquoi | Correction | Ne pas corriger si |
|---|---|---|---|---|---|
| S1 | C#, Java | `s += …` sur une chaîne dans une boucle | Chaîne immuable : chaque tour recopie tout, O(n²) | `StringBuilder` (ou `string.Join`, `String.join`) | Moins d'une dizaine de tours |
| S1 | Python | `s += …` sur une chaîne dans une boucle | Recopie possible (CPython optimise parfois) | `"".join(liste)` après mesure | Mesure sans gain |
| S1 | JavaScript | `s += …` dans une boucle | V8 utilise des chaînes en corde : souvent **déjà rapide** | Mesurer d'abord, `array.join` seulement si le bench le justifie | Presque toujours |
| C1 | tous | `List.Contains`, `list.contains`, `x in liste` dans une boucle | Recherche linéaire : O(n²) | `HashSet`, `set()` construit une fois | Petite collection |
| C4 | C#, Java, Python | `new Regex`, `Pattern.compile`, `String.matches`/`replaceAll`, `re.compile` dans une boucle | Regex recompilée à chaque tour | Champ statique compilé une fois | Appelé une fois |
| C7 | C# | `.Count() > 0` sur un `IEnumerable` | Parcourt toute la séquence pour savoir si elle est vide | `.Any()` | La source est une `List` (propriété `Count`, sans parenthèses) |
| C8 | C# | `.ToList()` / `.ToArray()` dans une boucle | Allocation d'une collection à chaque tour | Matérialiser une fois avant la boucle | La source change à chaque tour |
| E2 | tous | requête SQL, ORM (`findById`, `.objects.get`, `SaveChanges`), HTTP dans une boucle | N+1 allers-retours | Requête groupée (`IN`, `executemany`, `Include`, `select_related`), lot | L'API n'offre pas de lot |
| E7 | C# | `new HttpClient()` à chaque appel | Sockets non réutilisées, épuisement de ports | Instance partagée ou `IHttpClientFactory` | Application console à usage unique |
