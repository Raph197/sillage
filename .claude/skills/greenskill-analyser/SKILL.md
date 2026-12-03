---
name: greenskill-analyser
description: À utiliser quand on demande de réduire la consommation, l'empreinte ou le coût d'exécution d'un code (« réduis la consommation de… », « rends ce code plus sobre », « éco-conception », « green code », « pourquoi c'est lent / gourmand en mémoire / en requêtes »), ou avec /greenskill-analyser suivi d'un fichier ou d'un dossier. JavaScript, TypeScript et React en priorité ; C#, Java et Python pris en charge.
---

# GreenSkill : réduire la consommation du code, preuve à l'appui

Deux principes :
- **Une économie non mesurée n'est pas annoncée.** Une correction qui change une sortie n'est pas une économie.
- **L'analyse aussi consomme.** On scanne avant de lire : les tokens dépensés doivent rester petits devant le gain.

Dans ce fichier, `SKILL_DIR` désigne le dossier qui contient ce `SKILL.md`.

## Procédure

1. **Cadrer.** Cible demandée (fichier, dossier, fonction). Sans cible : `src/` et `api/`. Noter si le code est **de confiance** (le projet de l'utilisateur) ou **tiers non fiable** (dépôt téléchargé) : le code tiers ne s'exécute pas, on mesure une copie du motif.
2. **Pré-scanner.** `node SKILL_DIR/scripts/scan.mjs <cible>`. La sortie liste `RÈGLE Lnn [boucle] message` et le coût estimé : « tout lire ≈ X tokens ; zones signalées ≈ Y tokens ».
3. **Lire peu.** Ouvrir seulement les zones signalées (lecture avec décalage = ligne − 15, limite 30). Lire un fichier entier seulement s'il fait moins de 200 lignes, ou pour remonter qui appelle la fonction (une recherche du nom suffit souvent). Pour les composants React qui contiennent `useEffect`, `setInterval` ou `fetch`, vérifier aussi C2, C3, E1 et E4, que le scan ne voit pas.
4. **Qualifier** chaque candidat avec `SKILL_DIR/references/regles.md` (chercher la ligne de la règle, `| C1 |` par exemple, plutôt que tout lire). Garder un candidat seulement si les trois réponses sont oui :
   - le motif est réellement là (pas un faux positif du scan) ;
   - il est sur un chemin chaud : boucle, appel par élément, par lot (*chunk*), par rendu ou par requête ;
   - la taille réaliste dépasse la centaine d'éléments ou le millier d'appels.
5. **Mesurer avant / après** avec `SKILL_DIR/scripts/bench.mjs`. Écrire un fichier `cas-<règle>.mjs` qui exporte `tailles` (réaliste, ×10, ×100), `preparer(n)`, `avant(entree)`, `apres(entree)`, puis lancer `node --expose-gc SKILL_DIR/scripts/bench.mjs cas-<règle>.mjs`. Le bench compare les sorties et refuse le gain si elles diffèrent.
   - Code de confiance : `avant` importe la version d'origine (copie du fichier avant modification), `apres` importe le fichier corrigé.
   - Code tiers : recopier le motif fidèlement (mêmes structures, mêmes tailles de lots que le vrai chemin d'appel) et le dire dans le rapport.
   - Plusieurs chemins mènent au motif (fichier, flux, chaîne, réseau) : chercher qui fixe la taille des lots sur chacun et mesurer chaque chemin, le pire réaliste compris. Un flux Node, par exemple, livre des blocs de 64 Kio, bien plus petits qu'un découpage de fichier en 10 Mo.
6. **Corriger au plus petit** : une correction = un motif mesuré. Conserver validations, gestion d'erreurs et nettoyages (`clearInterval`, `removeEventListener`).
7. **Vérifier.** Lancer les tests et le lint du projet. Code tiers : au minimum `node --check <fichier>` (vérifie la syntaxe sans exécuter) et proposer la commande de tests à lancer dans un environnement de confiance. Gain inférieur à 10 % sur la taille réaliste : annuler la correction et la ranger dans « écarté ».
8. **Rapporter** au format ci-dessous.

## Quand ne pas corriger

| Situation | Décision |
|---|---|
| L'équivalence dépend d'une hypothèse sur les entrées (« ici ce sont toujours des chaînes ») | Ne pas corriger ; signaler avec l'hypothèse à vérifier |
| Concaténation de chaînes en JavaScript (`+=`) | Mesurer d'abord : V8 l'optimise souvent, contrairement à C# et Java |
| Collection fermée et petite (menu, liste de 7 spots, 48 éléments) | Écarter, même dans une boucle |
| Gain réel mais hors chemin chaud (exécuté une fois au démarrage) | Écarter |
| Bug fonctionnel trouvé en passant | Le signaler à part, ne pas le mêler aux corrections de consommation |

## Format du rapport

| Règle | Où (fichier:ligne) | Problème | Correction | Taille | Avant | Après | Sorties identiques |
|---|---|---|---|---|---|---|---|

Puis, sur une ligne chacun :
- **Écarté** : candidats du scan rejetés, et la raison (faux positif, petite collection, hors chemin chaud, gain < 10 %).
- **Non mesuré** : ce qui n'a pas pu l'être, et le script proposé.
- **Vérifications** : tests, lint ou `node --check` lancés, avec leur résultat.
- **Coût de l'analyse** : tokens de lecture estimés par le scan ; si l'outil l'affiche, tokens réels de la session.
- **Rentabilité** : gain par exécution × exécutions prévues, comparé au coût de l'analyse. Un gain sur une bibliothèque très utilisée paie vite ; un gain sur un script lancé une fois ne paie pas l'analyse.

## Erreurs fréquentes

| Erreur | Correction |
|---|---|
| Lire tout un fichier de 2 000 lignes pour trouver 3 motifs | Scanner, puis lire les zones |
| Annoncer un gain mesuré sur une copie du motif comme s'il venait du vrai fichier | Écrire « mesuré sur le motif recopié » |
| Modifier du code sans aucune vérification (« je n'ai pas pu lancer node ») | `node --check` ne fait qu'analyser la syntaxe, sans exécuter |
| Empiler six corrections dans un même passage | Une correction par motif mesuré ; les petites (< 10 %) partent dans « écarté » |
| Présenter un temps CPU comme des kilowattheures | Un temps indique un travail évité ; toute conversion en énergie est une hypothèse à nommer |
