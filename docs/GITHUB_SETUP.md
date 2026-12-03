# Mise en place de GitHub et Vercel (une seule fois, par P1)

État de départ : dépôt Git **local** avec 3 commits sur `main`, **aucun dépôt distant**. Rien n'a été envoyé ni déployé.
Compte GitHub détecté sur cette machine : `Raph197` (connecté via `gh`). Remplacez `<COMPTE>` par le compte ou l'organisation qui possède le dépôt (`Raph197` ou autre).

## Décision préalable : public ou privé ?

| | Public | Privé |
|---|---|---|
| Protection de `main` (obligation de PR + CI verte) | **gratuite** | **réservée aux offres payantes** de GitHub ; à défaut, il faut se discipliner |
| Secrets | aucun dans le dépôt (vérifié : aucune clé, `.env` ignoré) | idem |
| Jury | certains défis peuvent demander le dépôt (non précisé) | à ouvrir au besoin |

**Recommandation : public.** Données de démonstration seulement, aucun secret. Si vous préférez privé, ignorez l'étape 4 (protection) et appliquez la règle « jamais de push sur `main` » à la main.

## 1. Vérifier l'état local (PowerShell)

```powershell
cd "C:\Users\rapha\Desktop\Nuit de l'info"
git status
git log --oneline --graph --all
```
Attendu : `nothing to commit` (les fichiers de cette étape sont commités avant de continuer) et une ligne droite de commits sur `main`.

## 2. Se présenter à Git sur cette machine

```powershell
git config user.name "Votre Prénom"
git config user.email "votre-adresse@exemple.fr"
```
Les 3 premiers commits portent l'identité provisoire « Equipe Sillage » ; ce n'est pas un problème.

## 3. Créer le dépôt et envoyer le code

**Option A : avec la ligne de commande GitHub (`gh` est installé)**
```powershell
gh auth status
gh repo create <COMPTE>/sillage --public --source . --remote origin --description "Sillage - Nuit de l'Info 2026"
git push -u origin main
git push origin p3/data-detective
```
`--public` : voir la décision plus haut (mettre `--private` sinon).

**Option B : avec le site**
1. github.com → bouton **+** (en haut à droite) → **New repository**.
2. Repository name : `sillage`. Choisir **Public**. **Ne cochez rien** (pas de README, pas de .gitignore, pas de licence). Cliquez **Create repository**.
3. Dans PowerShell :
```powershell
git remote add origin https://github.com/<COMPTE>/sillage.git
git push -u origin main
git push origin p3/data-detective
```

## 4. Vérifier que tout est bien parti

```powershell
git remote -v
git branch -vv
gh repo view <COMPTE>/sillage --web
```
Sur GitHub : onglet **Code** → 3 commits sur `main`, dossier `src/data` présent (c'est lui qui avait été ignoré par erreur), onglet **Actions** → le workflow `ci` s'est lancé. Il doit passer au vert. S'il est rouge, ouvrez-le et copiez l'erreur dans le salon.

## 5. Configurer le dépôt pour 5 personnes

**Inviter les 4 autres** (remplacer les noms d'utilisateur GitHub) :
```powershell
gh api -X PUT repos/<COMPTE>/sillage/collaborators/<UTILISATEUR_P2> -f permission=push
gh api -X PUT repos/<COMPTE>/sillage/collaborators/<UTILISATEUR_P3> -f permission=push
gh api -X PUT repos/<COMPTE>/sillage/collaborators/<UTILISATEUR_P4> -f permission=push
gh api -X PUT repos/<COMPTE>/sillage/collaborators/<UTILISATEUR_P5> -f permission=push
```
Via le site : dépôt → **Settings** → **Collaborators** → **Add people**. Chacun doit **accepter l'invitation** reçue par e-mail.

**Fusion en « squash » uniquement, suppression automatique des branches fusionnées :**
```powershell
gh repo edit <COMPTE>/sillage --enable-squash-merge --enable-merge-commit=false --enable-rebase-merge=false --delete-branch-on-merge
```
Via le site : **Settings** → **General** → section **Pull Requests** : cochez *Allow squash merging* uniquement, et *Automatically delete head branches*.

**Protéger `main`** (dépôt public ou offre payante) :
```powershell
@'
{
  "required_status_checks": { "strict": true, "contexts": ["check"] },
  "enforce_admins": false,
  "required_pull_request_reviews": { "required_approving_review_count": 1 },
  "restrictions": null
}
'@ | gh api -X PUT repos/<COMPTE>/sillage/branches/main/protection --input -
```
Via le site : **Settings** → **Branches** → **Add branch ruleset** (ou *Add classic branch protection rule*) → cible `main` → cochez *Require a pull request before merging* (1 approbation) et *Require status checks to pass* (choisir `check`). `enforce_admins: false` laisse P1 débloquer une situation d'urgence.

## 6. Vérifier que la protection marche

```powershell
git switch main
git commit --allow-empty -m "test: protection"
git push origin main
```
Attendu : **le push est refusé** (« protected branch »). Annulez ensuite le commit de test : `git reset --hard HEAD~1` (sur votre copie locale de `main`, c'est le seul cas où c'est sûr).

## 7. Vercel (clics exacts) — à faire seulement après votre accord

1. vercel.com → **Log in** → **Continue with GitHub**.
2. **Add New…** → **Project** → section *Import Git Repository* : choisir `sillage` (si absent : **Adjust GitHub App Permissions** et autoriser le dépôt).
3. Écran de configuration : *Framework Preset* = **Vite** (détecté seul), *Build Command* = `npm run build`, *Output Directory* = `dist`. **Ne rien ajouter dans Environment Variables.**
4. **Deploy**. L'adresse `https://sillage-<...>.vercel.app` apparaît à la fin.
5. Contrôles : ouvrir `/surfrider`, **rafraîchir la page** (doit rester affichée : c'est le rôle de `vercel.json`) puis `/api/forecast?spot=torche` (doit renvoyer des données de vagues).
6. Chaque fusion dans `main` redéploie automatiquement ; chaque PR obtient une adresse de prévisualisation.

## 8. Ensuite, chacun démarre

Chaque membre suit l'étape 0 de [TEAM_WORKFLOW.md](TEAM_WORKFLOW.md), puis crée sa première branche (`p1/…`, `p2/…`, …) et ouvre sa fiche dans [TEAM_ASSIGNMENTS.md](TEAM_ASSIGNMENTS.md).
