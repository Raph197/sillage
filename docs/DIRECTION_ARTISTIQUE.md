# Direction artistique de SILLAGE

SILLAGE s'imprime comme une affiche risographie : deux encres (bleu et corail) sur papier crème, posées l'une sur l'autre, jamais parfaitement calées. Le site est un **magazine de surf imprimé en deux passages**, pas un tableau de bord.

## Encres (couleurs)

| Nom | Valeur | Rôle |
|---|---|---|
| Papier | `#f4efe4` | fond de page |
| Papier ombré | `#e6dfcf` | zones secondaires, bandeaux, lignes de tableau |
| Encre | `#14110f` | texte, structure, boutons principaux |
| Bleu riso | `#1f3aff` | ce que l'utilisateur fait ou mesure : actions au survol, liens, données, courbes |
| Corail fluo | `#ff5b49` | signal : anomalies, alertes, données fictives, état actif |
| Voiles | 12–18 % d'une encre sur papier | fonds de zones « anomalie » (corail) ou « vos données » (bleu) |

Le corail ne sert **jamais** de simple décoration : s'il apparaît, il signale quelque chose. Le texte ne se pose jamais sur corail ou bleu sans vérifier 4,5:1 (encre sur corail : environ 6:1 ; papier sur bleu : environ 5,8:1 ; corail sur papier : 2,8:1, donc jamais pour du texte).

## Typographie

- **Big Shoulders Display** (titres, chiffres-clés) : condensée, verticale, comme les titres de magazines de surf. Les chiffres importants sont composés en très grand dans cette police : ils deviennent l'image de la page.
- **Police système** (lecture) : lisible partout, sans téléchargement.
- **JetBrains Mono** : uniquement pour les données tabulaires et le chrono, là où l'alignement des chiffres compte.
- Échelle : 1,0625 rem de base ; titres de page `clamp(2.75rem, 8vw, 5rem)` ; titre d'accueil `clamp(3.5rem, 12vw, 9rem)`.
- Pas de capitales espacées en étiquette, pas de mot isolé en couleur dans un titre.

## Le signe : le sillage

Deux traits ondulés, bleu puis corail, en surimpression (`mix-blend-mode: multiply`). Il apparaît :

1. en grand sur l'accueil, à pleine largeur, tracé une seule fois au chargement (la seule animation non déclenchée par l'utilisateur) ;
2. en petit sous chaque titre de page ;
3. sur l'affiche et dans l'icône d'onglet.

Le titre d'accueil est imprimé « hors repérage » : l'encre bleue légèrement décalée sur l'encre corail. C'est le seul endroit où l'on se permet cet effet.

## Composition

- Grille éditoriale : texte aligné à gauche, colonnes de lecture ≤ 62 caractères, grands blancs assumés.
- Blocs à angles droits, bordures d'encre de 2 px ; pas d'ombre floue. L'ombre éventuelle est un **aplat décalé** (comme un second passage d'encre).
- Les chiffres-clés vont en tête de page, en grand ; le détail (tableaux, preuves) vient ensuite.

## Mouvement

- Boutons : léger décalage à l'appui (le tampon qui imprime).
- Barres de données : remplissage une fois à l'apparition.
- Résultat d'action (rejeu Data Detective, décision enregistrée) : apparition courte qui montre ce qui a changé.
- Tout est désactivé avec `prefers-reduced-motion: reduce`.
