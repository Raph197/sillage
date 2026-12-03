# Règles de travail Git (5 ordinateurs, débutants)

Dépôt de référence : GitHub. Mise en place du dépôt (une seule fois, par P1) : [GITHUB_SETUP.md](GITHUB_SETUP.md).

## Les 7 règles

1. **`main` ne bouge jamais directement.** On y arrive uniquement par Pull Request.
2. **Une branche = une petite tâche**, nommée `p3/export-csv` (votre numéro, un slash, la tâche). Durée de vie : moins de 90 minutes.
3. **On ne touche que ses fichiers** (voir `TEAM_ASSIGNMENTS.md`).
4. **Un commit toutes les 30 minutes** et un `git push` en même temps : ce qui est sur GitHub n'est jamais perdu.
5. **Avant une PR** : on met sa branche à jour avec `main`, puis `npm run lint`, `npm test`, `npm run build`.
6. **Une PR = un relecteur** parmi les 4 autres (5 minutes : ça se lance ? ça touche-t-il d'autres fichiers ?).
7. **En cas de doute, on demande avant de forcer.** Jamais de `git push --force`, jamais de `git reset --hard` sans en parler.

## Le cycle complet, pas à pas (PowerShell)

Remplacez `p3/export-csv` par votre branche. Chaque étape dit ce qu'elle fait.

**0. Une seule fois : cloner le dépôt et se présenter à Git**
```powershell
git clone https://github.com/<COMPTE>/<DEPOT>.git
cd <DEPOT>
git config user.name "Votre Prénom"
git config user.email "votre-adresse@exemple.fr"
npm install
```
`clone` copie le dépôt sur votre ordinateur ; `config` met votre nom sur vos commits ; `npm install` installe les outils.

**1. Partir d'un `main` à jour**
```powershell
git switch main
git pull
```
`switch` change de branche ; `pull` récupère le travail des autres.

**2. Créer votre branche**
```powershell
git switch -c p3/export-csv
```
`-c` crée la branche et vous place dessus.

**3. Travailler, puis regarder ce qui a changé**
```powershell
git status
```
Rouge = modifié mais pas encore préparé. Vérifiez que seuls **vos** fichiers apparaissent. Un fichier qui n'est pas à vous ? Annulez-le : `git restore chemin/du/fichier`.

**4. Enregistrer (commit) et envoyer (push)**
```powershell
git add src/features/surfrider
git commit -m "feat(surfrider): ajoute l'export CSV"
git push -u origin p3/export-csv
```
`add` choisit ce qu'on enregistre (donnez **vos dossiers**, évitez `git add .` si vous n'êtes pas sûr) ; `commit` crée un point de sauvegarde ; `push` l'envoie sur GitHub. `-u` n'est nécessaire qu'au premier envoi de la branche ; ensuite `git push` suffit.

**5. Avant d'ouvrir la PR : récupérer `main` et contrôler**
```powershell
git fetch origin
git rebase origin/main
npm run lint
npm test
npm run build
git push --force-with-lease
```
`rebase` rejoue vos commits au-dessus du `main` le plus récent. Après un `rebase`, le seul cas où l'on pousse en forçant, c'est **sur sa propre branche** avec `--force-with-lease` (plus sûr que `--force`). Jamais sur `main`.

**6. Ouvrir la Pull Request**
Sur GitHub, ouvrez le dépôt : un bandeau jaune « Compare & pull request » apparaît. Cliquez dessus, mettez un titre clair, écrivez en deux lignes ce qui change et comment le voir, puis **Create pull request**. Demandez à un relecteur dans la colonne de droite, **Reviewers**.

**7. Fusionner**
Quand la CI est verte et qu'un relecteur a approuvé : bouton **Squash and merge**, puis **Delete branch**.

**8. Revenir à zéro pour la tâche suivante**
```powershell
git switch main
git pull
git branch -d p3/export-csv
```

## Si ça se passe mal

| Situation | Que faire |
|---|---|
| « Your branch is behind » | `git pull` (sur `main`) ou `git rebase origin/main` (sur votre branche) |
| `git push` refusé (« rejected ») | Ne pas forcer. `git fetch origin`, `git rebase origin/main`, relancer les tests, puis `git push --force-with-lease` **sur votre branche seulement** |
| Conflit pendant `rebase` (`CONFLICT` dans le terminal) | 1) `git status` : repérez les fichiers en conflit. 2) Si ce n'est **pas** votre fichier : `git rebase --abort` et appelez son propriétaire. 3) Si c'est le vôtre : ouvrez le fichier, gardez la bonne version entre `<<<<<<<` et `>>>>>>>`, supprimez ces marqueurs, puis `git add <fichier>` et `git rebase --continue` |
| Conflit sur `package-lock.json` | Ne le résolvez pas : `git rebase --abort`, demandez à P1 d'ajouter la dépendance |
| J'ai commité sur `main` par erreur | Ne pas pousser. `git branch p3/sauvegarde` (garde votre travail), puis demandez de l'aide pour remettre `main` d'équerre |
| J'ai modifié le fichier de quelqu'un d'autre | `git restore chemin/du/fichier` avant d'ajouter ; s'il est déjà commité, prévenir le propriétaire |
| Je ne sais plus où j'en suis | `git status` puis `git log --oneline -5` ; envoyez la sortie dans le salon |

## Commits

- Message court, à l'impératif, en français : `feat(sonde): ajoute le bouton Simuler un dépassement`.
- Préfixes : `feat` (fonctionnalité), `fix` (correction), `style` (visuel), `docs`, `test`, `chore` (outillage).
- **Ne jamais committer** : clés, mots de passe, fichier `.env`, `node_modules`, fichiers > 500 Ko (demander).

## Pull Requests

- Titre = résumé d'une ligne ; description = **ce que ça change** et **comment le voir** (capture si visuel).
- Taille cible : moins de 300 lignes modifiées.
- Une PR ne touche que les dossiers de son auteur. Seule exception : P1.
- Relecteur : vérifie que ça se lance, que rien d'étranger n'est modifié, et qu'un test existe pour la logique.

## Fusion contrôlée

- **Squash and merge** uniquement (un commit propre par PR).
- **Fenêtres de fusion groupées** (limitent les surprises) : 20h30, 22h00, 00h00, 01h30, 03h00, 05h00. Entre deux, seuls les correctifs.
- **Gel du code à 07h00** : corrections de bugs bloquants uniquement, validées par P1.
- Après chaque fusion, P1 vérifie le site déployé.

## Éviter les conflits

1. Un dossier = un propriétaire.
2. `package.json`, `package-lock.json`, `routes.jsx`, `App.jsx`, `index.html`, `vite.config.js`, `vercel.json`, `.gitignore` : **P1 seul**.
3. `src/contracts/` : gelé à 20h30 ; changement = PR validée par les 5.
4. Pas de reformatage global, pas de renommage de fichiers qui ne sont pas à vous.
5. Quand vous utilisez Claude Code ou un autre assistant : précisez dans votre demande « ne modifie que `src/features/<mon dossier>` ».

## Tests avant intégration

- **Automatique (CI)** : lint, tests, build. Rouge = pas de fusion.
- **Manuel, 2 minutes** : la page s'ouvre sans erreur dans la console ; la touche Tab atteint le nouvel élément ; pas de défilement horizontal à 360 px de large.
- **Chaque fonctionnalité apporte au moins un test** sur sa logique (agrégation, simulation, validation), pas sur le visuel.

## Hygiène pendant la Nuit

- **Une seule personne déploie** : P1. Vérifier l'URL en ligne après chaque fenêtre de fusion.
- Pousser sa branche **toutes les 30 minutes**, même inachevée.
- Interdit : `git push --force` sur `main`, `git reset --hard` sans en parler, modification directe depuis le site GitHub.
