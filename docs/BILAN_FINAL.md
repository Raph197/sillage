# Bilan final de SILLAGE (audit du 3/12/2026, vers 21h)

Site : https://sillage-mu-nine.vercel.app · dépôt : `Raph197/sillage`, branche `main`.
Ce document distingue ce qui a été **vérifié** (avec la méthode) de ce qui ne l'a **pas** été. Rien n'est présenté comme fonctionnel sans preuve.

## 1. État général

Le site est en ligne, complet sur ses 11 routes, sans erreur JavaScript, sans cookie, sans domaine externe chargé. **Deux points bloquent le défi Conforme by design** et dépendent de l'équipe, pas du code :

1. **Compteur d'audience hors service en ligne** : `/api/stats` et `/api/hit` répondent **503** (« mesure non configurée ») car les variables `UPSTASH_REDIS_REST_URL` et `UPSTASH_REDIS_REST_TOKEN` ne sont pas dans Vercel. La base Upstash existe (Londres). À faire : *Vercel → Settings → Environment Variables* (Production et Preview), puis *Deployments → Redeploy*.
2. **Identité de l'éditeur manquante** dans `src/features/legal/tiers.js` (`EDITEUR`) : le site affiche en corail « À renseigner » sur `/mentions` et `/confidentialite`. Il faut : nom de l'équipe et de l'établissement, nom d'un membre majeur responsable de la publication, adresse e-mail lue pendant le concours.

## 2. Problèmes trouvés, par gravité

| Gravité | Problème | État |
|---|---|---|
| Bloquant | Compteur 503 en ligne (variables Vercel absentes) | **À faire par l'équipe** (voir §1) |
| Bloquant | `EDITEUR` vide : mentions légales incomplètes | **À faire par l'équipe** |
| Élevé | README obsolète (« aucun code écrit ») | Corrigé : README réécrit |
| Moyen | Accueil : conditions de mer en liste brute, sans source ni heure, « niveau de la mer » non expliqué | Corrigé : valeurs en grille, source Open-Meteo, heure du relevé (Paris), explication du niveau d'eau |
| Moyen | Data Detective : le chiffre brut (46,7 h) et le tableau corrigé (33 h) se contredisaient sans explication | Corrigé : le texte nomme le calcul brut et renvoie à la preuve |
| Moyen | Data Detective : changer de spot gardait la preuve ouverte et le rejeu du spot précédent | Corrigé (état remis à zéro par spot) |
| Moyen | Espace Surfrider : sessions de l'utilisateur non distinguées des sessions fictives | Corrigé : compte séparé « N sessions de démonstration (fictives) et M sur cet appareil » + phrase d'introduction |
| Moyen | Affiche quasi vide avec une ou deux sessions | Corrigé : décor fixe (soleil corail, houle bleue), saison (« Hiver 2026-2027 »), spots ; tests ajoutés |
| Faible | Session en cours : le spot n'était pas rappelé | Corrigé |
| Faible | Session en cours avec un spot disparu de la liste : plantage à l'enregistrement | Corrigé (message d'erreur) |
| Faible | Pas de favicon ni de description de page | Corrigé (`public/favicon.svg`, `meta description`, `theme-color`) |
| Faible | Tant que le compteur est en 503, chaque page vue affiche une erreur réseau dans la console | Disparaît avec le point bloquant n°1 |
| Info | Branches locales `p1/…`, `p2/…`, `p3/…`, `p4p5/…`, `docs/mise-en-ligne` | Toutes fusionnées dans `main` ; peuvent être supprimées |

### Second passage (audit approfondi, 3/12 vers 21h30)

| Gravité | Problème | État |
|---|---|---|
| Critique | « Abandonner » effaçait la session en cours sans confirmation, à côté de « Terminer » | Corrigé : confirmation explicite |
| Critique | Stockage plein ou bloqué : « Terminer » échouait sans message (session perdue pour l'utilisateur) ; idem au lancement et pour les décisions | Corrigé : message clair, la session en cours est conservée, le motif reste dans le champ |
| Important | Seuil de la sonde : taper « 30 » donnait 50 (la valeur était bornée à chaque frappe) | Corrigé : saisie libre, appliquée quand elle est entre 5 et 60 |
| Important | Data Detective : formulaire de décision proposé sur les spots sans anomalie | Corrigé : message « aucune décision à prendre » |
| Important | Data Detective : la dernière décision n'apparaissait pas près du chiffre | Corrigé : « Votre dernière décision pour ce spot » |
| Important | `/stats` disait « fonctionne sur le site en ligne » alors qu'on y est | Corrigé : distingue « non configuré » (503) et « indisponible » |
| Important | Erreur non gérée dans la console si le navigateur refuse le service worker | Corrigé |
| Amélioration | Même titre d'onglet sur toutes les pages | Corrigé : titre par page (testé) ; l'alerte de la sonde s'y ajoute sans l'écraser |
| Amélioration | Export CSV / JSON : lien révoqué immédiatement (peut annuler le téléchargement sous Firefox/Safari) | Corrigé |
| Amélioration | Aucun en-tête de sécurité, `robots.txt` renvoyait la page HTML | Corrigé : CSP `'self'` stricte (le navigateur bloque tout domaine tiers), `nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy` ; `robots.txt` |
| Connu, non corrigé | `/api/hit` accepte n'importe quel envoi : on peut gonfler le compteur | Limite assumée d'une mesure sans identifiant ; à dire au jury si la question vient |
| Connu, non corrigé | Les cases cochées pendant une session ne survivent pas à un rechargement (le chrono, lui, survit) | Faible : la saisie se fait en fin de session |

## 3. Fonctionnalités vérifiées

Vérifications faites le 3/12 sur le site en ligne (navigateur intégré, 375 px et bureau) et en local.

| Fonctionnalité | Vérifié | Comment |
|---|---|---|
| 11 routes, rechargement sans 404 (`/surfrider` + F5) | Oui | requêtes HTTP 200 sur chaque route |
| Prévisions `/api/forecast?spot=torche` | Oui | JSON Open-Meteo, `source: open-meteo` ; spot inconnu → 400 |
| Session : chrono, persistance au rechargement, débrief | Oui | session lancée, page rechargée, chrono toujours là, session terminée → `/debrief` |
| Data Detective : règle, 24 sessions sources, 5 anomalies (2 doublons, 2 fins avant début, 1 durée aberrante), rejeu, décision | Oui | parcours dans le navigateur + 12 tests |
| Export CSV | Partiel | tests (échappement, formules neutralisées) ; ouverture dans Excel **non testée** |
| Sonde : direct, seuil, dépassement simulé | Oui (avant cet audit) | tests + navigateur |
| Hors-ligne : service worker actif sur Vercel | Partiel | « Prêt pour le hors-ligne » affiché sur le site en ligne ; rechargement **hors connexion sur Vercel non testé** (testé avec `vite preview`) |
| Aucun cookie | Oui | `document.cookie` vide |
| Aucun domaine externe | Oui | onglet Réseau sur 7 pages : uniquement `sillage-mu-nine.vercel.app` ; test automatique |
| Fonctions serveur à Londres | Oui | en-tête `x-vercel-id` : `…::lhr1::…` |
| Compteur d'audience | **Non** | 503 en ligne (voir §1) ; logique testée avec un store en mémoire et un faux Upstash |
| Redis indisponible | Oui (code + tests) | erreur Upstash → 502 « compteur indisponible », l'envoi côté navigateur échoue sans bruit, `/stats` affiche « indisponible » |
| Mobile 375 px | Oui | pas de défilement horizontal (largeur de page = largeur d'écran) |

## 4. Les cinq défis

### Data Detective (BGH)
- **Implémenté** : sur `/surfrider`, le chiffre « exposition cumulée » ; « Pourquoi ce chiffre ? » montre la règle de calcul et les sessions sources ; chaque anomalie est nommée ; « Rejouer l'incohérence » compare résultat initial et résultat corrigé ; décision « accepter » ou « laisser à vérifier » avec **motif obligatoire**, enregistrée avec identifiant et date, consultable dans le journal (survit au rechargement).
- **Preuves** : `tests/surfrider.test.js`, `tests/anomalies-courtes.test.js` ; parcours vérifié en ligne.
- **Reste à faire** : savoir où déposer le lien ; une capture du parcours pour le dossier.
- **Écarts** : aucun constaté avec les trois attendus de la fiche.

### Conforme by design (IUT Bayonne)
- **Implémenté** : mentions légales et politique propres au site, registre des traitements (`docs/LIVRABLE_CONFORME.md`), 3 liens de partage sans script, aucun cookie ni traceur, polices locales, prévisions appelées par le serveur (IP du visiteur non transmise), export/effacement des données, compteur sans cookie ni identifiant, statistiques en lecture libre (`/stats`, `/api/stats`), sous-traitants listés avec leur lieu.
- **Preuves** : `tests/legal.test.js` (aucun domaine non déclaré, pas de `document.cookie`, chaque service cité) ; onglet Réseau et cookies vérifiés en ligne.
- **Reste à faire (bloquant)** : variables Upstash dans Vercel puis **visite témoin** (`/sonde` puis `/stats`) ; renseigner `EDITEUR` ; captures Réseau et Cookies ; export du PDF (4 pages max).
- **Écarts avec la fiche** : « mesure d'audience qui fonctionne vraiment » **non satisfaite à ce jour** (503). Mentions incomplètes tant que `EDITEUR` est vide. Les deux sont des pénalités probables si rien n'est fait.

### Ctrl+Alt+Lab (myDiL)
- **Implémenté** : objet imaginaire avec identité (« Veilleuse de La Torche », turbidité, pourquoi c'est utile aux surfeurs), simulation déterministe crédible (marée, cycle du jour, dérive, bruit, pics de ruissellement), mise à jour seule toutes les 2 s, réaction au seuil (alerte, titre d'onglet, journal), seuil réglable, bouton « Simuler un dépassement », pause, widget sur l'accueil.
- **Preuves** : `tests/sonde.test.js` ; démonstration en direct sur `/sonde`.
- **Reste à faire** : rien de technique.
- **Écart possible** : défi **réservé aux équipes de sites situés en France** : à confirmer pour votre site.

### GreenSkill (Salvia)
- **Implémenté** (4/12) : skill installé et versionné dans `.claude/skills/greenskill-analyser/` (déclenché par « réduis la consommation de… » ou `/greenskill-analyser`) : procédure frugale (pré-scan puis lecture ciblée), 25 règles JS/React, C#, Java, Python, `scripts/scan.mjs` (candidats + estimation des tokens de lecture), `scripts/bench.mjs` (avant/après, refuse un gain si les sorties diffèrent).
- **Preuves** : `greenskill/RESTITUTION.md` : PapaParse (flux 1 M lignes 722 → 10 ms), turndown (×1,5), mustache.js (correction annulée, gain < 10 %), Sillage (`formatLocal` ×36) ; comparaison sans/avec skill sur PapaParse (travail réel 62 433 → 29 040 tokens, 75 → 4 lignes modifiées) ; seuil de rentabilité tokens contre CPU avec sources. `tests/greenskill-scan.test.js` (11 tests).
- **Reste à faire** : lancer les suites de tests de PapaParse et turndown avec les correctifs (`greenskill/restitution/patches/`) dans un environnement de confiance avant toute proposition en amont.
- **Écart** : gains des bibliothèques mesurés sur des copies du motif (code tiers non exécuté) ; conversions en énergie = hypothèses sourcées.

### Getlink (Mission sous la Manche)
- **Implémenté** (4/12) : traversée de 5 min jouable depuis toutes les pages ; réseau **réellement coupé** pour l'appli (fetch enveloppé : faible puis coupé, retour à l'arrivée) ; remous (écran qui tremble, supprimé si mouvement réduit), tunnel (mode sombre), contrôle britannique (accueil, session, débrief, Traversée et quiz en anglais), retour français, pause en famille (quiz de 10 questions, « Le savais-tu ? », mode deux équipes), arrivée ; frise avec « Y aller » pour la démo ; détection d'une vraie coupure ou d'une connexion 2G ; reprise après rechargement ; prévisions limitées à 4 s puis dernière valeur connue signalée. Présentation dans le README (ergonomie, accessibilité, mode dégradé).
- **Preuves** : `tests/traversee.test.js` (15 tests) ; parcours vérifié dans le navigateur le 4/12 : tunnel → `fetch` échoue « Réseau coupé (traversée simulée) », thème sombre ; contrôle → session lancée et enregistrée en anglais pendant la coupure ; quiz à deux équipes joué au clavier jusqu'au score ; mobile 375 px.
- **Reste à faire** : test hors connexion réel sur le site en ligne (F12 → Réseau → Hors connexion, recharger) après déploiement de cette version.
- **Écart** : affiche, Surfrider, sonde et pages légales restent en français.

## 5. Tests exécutés (3/12, après corrections)

| Commande | Résultat |
|---|---|
| `npm run lint` | 0 erreur, 0 avertissement |
| `npm test` | 9 fichiers, **45 tests**, tous réussis (nouveaux : saison de l'affiche, titres de page) |
| Parcours sur le build de production local avec les en-têtes CSP | aucune violation CSP ; seuil 30 appliqué ; dépassement simulé → titre d'alerte puis titre correct en changeant de page ; décision Data Detective enregistrée et rappelée ; spot sans anomalie ; stockage simulé plein → message ; abandon confirmé |
| `npm run build` | réussi |
| Tests end-to-end, TypeScript | **non applicables** : le projet n'en a pas (JavaScript, pas de Playwright configuré) |
| Accessibilité automatique (axe-core) | **non relancée** dans cet audit (dernier passage : 0 violation sur 11 routes) ; les ajouts réutilisent les classes et couleurs existantes |

## 6. Vérifications manuelles pour l'équipe

1. Après ajout des variables : ouvrir `/api/stats` (JSON, pas 503), puis `/sonde`, puis `/stats` : la ligne « Sonde » augmente de 1. Recommencer une fois.
2. F12 → Réseau → **Hors connexion**, recharger l'accueil : le site s'affiche, « Données de repli » apparaît, la Traversée se lance.
3. Ouvrir `sessions.csv` (bouton sur `/surfrider`) dans Excel ou LibreOffice : accents corrects, une ligne par session.
4. Sur un vrai téléphone en 4G : session complète, affiche, sonde, traversée.
5. Lecteur d'écran (NVDA ou VoiceOver) sur `/session` et `/surfrider`, si le temps le permet.
6. Captures pour le PDF Conforme : onglet Réseau (toutes pages) et Application → Cookies.

## 7. Risques avant la présentation

- **Le compteur** : si les variables ne sont pas ajoutées, la visite témoin échoue devant le jury Conforme.
- **Les mentions** : « À renseigner » visible sur le site en ligne.
- **Démo hors-ligne** : la tester avant, sur la machine de démonstration ; le service worker se prépare au premier chargement en ligne.
- **Token Upstash** : il a circulé dans une conversation ; le régénérer si possible, puis mettre le nouveau dans Vercel.
- **Open-Meteo** : si l'API tombe, l'accueil passe en repli (signalé) ; aucune page ne casse.
