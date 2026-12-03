# Règles de travail Git (5 ordinateurs)

## Branches
- **`main`** : toujours déployable. Protégée : pas de push direct, merge par Pull Request uniquement, CI verte requise. Vercel déploie `main` automatiquement.
- **Branches de fonctionnalité** : `p1/session-chrono`, `p3/data-detective`… (préfixe = votre numéro). Vie courte : **< 90 minutes**, puis PR.
- Pas de branche `develop`. Une seule branche d'intégration = `main`.

## Commits
- Petits, fréquents (au moins un toutes les 30 min), message à l'impératif en français : `feat(sonde): ajoute le bouton Simuler un dépassement`.
- Préfixes : `feat`, `fix`, `style`, `docs`, `test`, `chore`.
- Ne jamais committer : clés, `.env`, `node_modules`, gros fichiers (> 500 Ko : demander).

## Pull Requests
- Titre = le commit principal ; description = **ce que ça change, comment le voir** (une capture si visuel).
- **1 relecteur** parmi les 4 autres (celui qui est disponible). Relecture de 5 min : ça se lance ? ça touche-t-il les fichiers de quelqu'un d'autre ?
- Une PR ne touche **que** les dossiers de son auteur (voir TEAM_ASSIGNMENTS). Exception : P1.
- Taille cible : < 300 lignes modifiées.

## Fusion
- **Squash and merge** ; supprimer la branche après.
- **Avant** d'ouvrir la PR : `git pull --rebase origin main` sur sa branche, puis `npm run lint && npm test && npm run build` (identique à la CI).
- Fenêtres de fusion groupées (limite les surprises) : 20h30, 22h00, 00h00, 01h30, 03h00, 05h00. Entre deux, on peut fusionner un correctif.
- **Gel du code à 07h00** : seules corrections de bugs bloquants, sur validation de P1.

## Éviter les conflits
1. **Un dossier = un propriétaire.** On ne modifie pas le dossier d'un autre.
2. `package.json`, `package-lock.json`, `routes.jsx`, `index.html`, `vite.config.js` : **P1 seul**. Besoin d'une dépendance ? Message « P1, ajoute <paquet> ». Conflit sur le lockfile : on supprime les marqueurs et P1 relance `npm install`.
3. `contracts/` : gelé à 20h30 ; changement = PR validée par les 5.
4. Pas de reformatage global, pas de renommage de fichiers qui ne sont pas à soi.
5. Si un conflit apparaît quand même : **ne pas le résoudre seul si ce n'est pas votre fichier** ; appeler le propriétaire.
6. Utiliser les assistants IA **dans son propre dossier** ; demander à l'IA de ne pas modifier le reste (le dire dans le prompt).

## Tests avant intégration
- **CI** (GitHub Actions) : lint → tests → build. Rouge = pas de merge.
- **Manuel (2 min)** avant chaque PR : la page se charge sans erreur dans la console ; clavier (Tab) atteint le nouvel élément ; pas de scroll horizontal sur 360 px de large.
- **Chaque feature** apporte au moins 1 test sur sa logique pure (agrégation, simulation de la sonde, détection d'anomalie…), pas sur le visuel.

## Hygiène pendant la Nuit
- **Une seule personne déploie** : P1 (merge sur `main` = déploiement ; vérifier l'URL en ligne après chaque fenêtre).
- **Sauvegarde** : le dépôt GitHub est la source de vérité ; pousser sa branche toutes les 30 min même non finie.
- **Ce qu'on ne fait pas** : force-push sur `main`, `git reset --hard` sans en parler, édition directe sur GitHub web.
