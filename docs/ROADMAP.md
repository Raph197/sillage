# Planning, risques et checklists

Heure de départ : **18h30** le jeudi 3/12. Fin des développements : **8h01** le vendredi 4/12. Marge de sécurité : gel interne à 07h00.

## 1. Planning réaliste

| Heure | Objectif | Sortie vérifiable |
|---|---|---|
| 18h30-19h15 | **Phase 0** : décisions (voir §3), dépôt GitHub, comptes (Vercel, Umami), question aux organisateurs, déclaration des 5 défis | dépôt créé, 5 défis déclarés (ou confirmation de l'heure limite) |
| 19h15-22h00 | **Phase 1** : tranche verticale par personne sur données de maquette | squelette fusionné ; chaque feature tourne seule |
| **22h00** | **Intégration 1** : **première mise en ligne** (même moche) | URL publique qui répond |
| 22h00-01h30 | **Phase 2** : fonctionnalités complètes | gel fonctionnel à 01h30 |
| **01h30** | **Intégration 2** : les 5 défis ont chacun une version minimale valide (cases de la checklist §4) | checklist §4 à plus de 70 % |
| 01h30-05h00 | **Phase 3** : finition, accessibilité, performance, textes, PDF Conforme, passage GreenSkill ; sommeil par roulement (2 personnes, 90 min chacune, à partir de 03h00, jamais P1 et P5 en même temps) | audit contrastes/clavier, PDF 4 p., avant/après GreenSkill |
| 05h00-07h00 | **Phase 4** : chasse aux bugs sur l'URL **en ligne**, README, script de démo | aucun bug bloquant en production |
| **07h00** | **Gel du code** | tag `rendu-final` |
| 07h00-07h45 | Vérifications finales (checklist §5), visite témoin, dépôt des liens demandés par chaque défi | tous les liens remis |
| 08h01 | Fin officielle | — |
| Après | Le site reste en ligne jusqu'au **11/12** au moins ; surveiller les e-mails (lots, adresses) ; résultats diffusés à partir du 4/12 | — |

Si on prend du retard à 01h30 : on coupe d'abord **Getlink bonus** (quiz → version minimale), puis **affiche v2**, jamais Data Detective ni Conforme (les deux ont des pénalités/éliminations).

## 2. Risques et mesures préventives

| # | Risque | Probabilité | Impact | Mesure |
|---|---|---|---|---|
| 1 | Heure limite de déclaration des défis dépassée | moyenne | élevé | Déclarer les 5 défis **dès 19h** ; confirmer l'heure sur Discord |
| 2 | Le choix du sujet n'est pas libre / un seul jury | inconnue | élevé | Poser les 6 questions (ANALYSE_SUJETS §0) ; plan B Explorateur documenté |
| 3 | Usage de l'IA encadré par des règles 2026 introuvables | moyenne | élevé | Question n°5 ; en attendant, noter dans le README quelles parties ont été assistées |
| 4 | Conflits Git, intégration tardive | élevée | élevé | Propriétaires de dossiers, fenêtres de fusion, première mise en ligne à 22h |
| 5 | Pénalités Conforme (contradiction doc/site) | moyenne | moyen | Aucun appel tiers non listé (polices, CDN, vidéos) ; P5 relit chaque PR touchant `index.html` ; `Network` du navigateur vérifié à 01h30 et 06h00 |
| 6 | Fonction serveur/API météo en panne | moyenne | moyen | Repli sur `forecast.fallback.json` ; l'UI indique « données de repli » |
| 7 | Hors-ligne (service worker) qui sert de vieux fichiers | moyenne | moyen | Tests en mode avion à 01h30 ; stratégie de mise à jour décidée par P4 |
| 8 | Données de démo prises pour des vraies | moyenne | élevé | Bandeau permanent « données de démonstration » ; mentionné dans mentions légales (et dans le document Data Detective) |
| 9 | Éligibilité Ctrl+Alt+Lab (France) | faible | moyen | Vérifier le site de notre établissement dès 19h |
| 10 | Direction artistique qui dérive en « site générique » | moyenne | moyen | Cahier des charges DA (CONCEPT.md), revue visuelle à 22h et 01h30 |
| 11 | Fatigue | certaine | moyen | Sommeil par roulement, dernière heure sans nouvelle fonctionnalité |
| 12 | Aucune équipe n'a le niveau de traiter un défi → temps perdu | moyenne | moyen | Un défi = un propriétaire ; coupe-circuit à 01h30 |
| 13 | Secrets exposés dans un dépôt public | faible | élevé | Aucune clé côté client ; `.env` ignoré ; pas d'IA générative dans le produit |

## 3. Décisions à prendre dans l'heure (phase 0)

1. **Valider le sujet recommandé (Surfeurs)** — ou basculer sur l'Explorateur si les organisateurs répondent dans ce sens.
2. **Poster les 6 questions** sur le Discord officiel.
3. **Déclarer les 5 défis** (Data Detective, Conforme by design, Ctrl+Alt+Lab, GreenSkill, Getlink) sur la plateforme.
4. Créer le dépôt GitHub, inviter les 5, activer la protection de `main`.
5. Vercel : relier le dépôt, vérifier qu'un déploiement vide répond.
6. Attribuer P1-P5.

## 4. Checklist de validation des défis (à cocher à 01h30 puis 06h00)

**Data Detective**
- [ ] Un résultat précis choisi (ex. « heures d'exposition cumulées sur un spot »)
- [ ] Bouton/lien pour voir les données sources **et** la règle de calcul
- [ ] Cas d'incohérence rejouable ; résultat initial vs corrigé affichés côte à côte
- [ ] Choix « accepter la correction » ou « laisser à vérifier » + motif ; décision consultable après rechargement
- [ ] Intégré au site (pas une page isolée)

**Conforme by design**
- [ ] Mentions légales et politique de confidentialité qui décrivent **ce que fait réellement** le site (hébergeur, données, durée, droits, sous-traitants avec lieu d'hébergement)
- [ ] ≥ 2 boutons de partage fonctionnels, sans SDK ni traceur
- [ ] Mesure d'audience qui compte réellement ; accès lecture donné ; **visite témoin** testée
- [ ] Onglet Réseau : **aucune** requête vers un domaine non listé (polices, images, scripts)
- [ ] Aucun cookie/traceur soumis à consentement posé avant choix ; refus aussi simple que l'acceptation
- [ ] PDF ≤ 4 pages : URL, accès stats, registre des traitements, justification partage/audience
- [ ] Aucune incohérence entre PDF et site

**Ctrl+Alt+Lab**
- [ ] Identité : nom, ce qu'elle mesure, où, pourquoi utile pour le sujet
- [ ] Données simulées avec cycle + bruit + pics (pas de hasard brut)
- [ ] Affichage qui se met à jour seul ; réaction visuelle au seuil
- [ ] Bouton « Simuler un dépassement » déclenche la réaction immédiatement
- [ ] Éligibilité « site en France » confirmée

**GreenSkill**
- [ ] Skill installé dans le dépôt, déclenché par « réduis la consommation de… » ou `/greenskill-analyser`
- [ ] Règles concrètes (au moins 8) qui détectent **et** proposent une correction
- [ ] Passage sur notre code, avec avant/après mesurés (poids, requêtes, rendus) consigné dans le README
- [ ] Où/comment remettre le livrable : confirmé

**Getlink**
- [ ] Bouton « Traversée » : coupe (réellement via service worker ou en simulation clairement annoncée) la connexion
- [ ] Remous (tremblement, désactivé avec `prefers-reduced-motion`) · tunnel (mode sombre) · contrôle britannique (anglais) · retour (français)
- [ ] Pause en famille : activité hors-ligne (quiz bilingue)
- [ ] Messages d'état compréhensibles en 3 secondes ; fonctions essentielles (session, débrief) utilisables hors-ligne

## 5. Checklist de vérifications avant de commencer (la première heure)

- [ ] Heure limite de déclaration des défis connue
- [ ] Réponses aux 6 questions (ou décision d'avancer sans)
- [ ] 5 défis déclarés
- [ ] Éligibilité France (Ctrl+Alt+Lab)
- [ ] Dépôt GitHub, `main` protégée, 5 collaborateurs
- [ ] Vercel relié, déploiement vide OK
- [ ] Node installé sur les 5 machines (même version majeure), `git` configuré (nom/e-mail)
- [ ] Salon d'équipe (un fil unique) + rôles P1-P5
- [ ] Open-Meteo : conditions d'usage relues, URL de test OK
- [ ] Compte Umami (ou décision compteur maison)

## 6. Checklist de rendu (07h00-07h45)

- [ ] URL publique stable, testée depuis un autre réseau et sur mobile
- [ ] Tag `rendu-final`, README à jour (liens, comment lancer, défis visés, explications demandées)
- [ ] PDF Conforme et document GreenSkill déposés/lien remis
- [ ] Visite témoin effectuée et visible dans les stats
- [ ] Bandeau « données de démonstration » en place
- [ ] Contacts d'équipe (nom, e-mail, adresse) renseignés sur la plateforme (les lots en dépendent)
