# Stratégie de compétition

Il est ~18h30 le 3/12 ; la Nuit a commencé à 16h39 et les développements sont figés à 8h01 (≈ 13 h restantes). **Chaque heure de débat coûte du développement.** Ce document tranche.

## 1. Les trois faits qui structurent tout

1. **5 défis maximum par équipe, à déclarer avant une heure non précisée** [FAIT] → la sélection est un budget, pas une liste de souhaits. Vos « 5 à 7 défis » deviennent **5 + des remplaçants**.
2. **Un défi est « orthogonal » au sujet et jugé par son propre jury selon ses propres critères** [FAIT] → les prix se gagnent sur les grilles des défis ; **le sujet sert de support cohérent** (et reste notre « défi principal », barème inconnu).
3. **Le barème du sujet principal n'est publié pour aucun des trois sujets** [FAIT] → nous ne pouvons pas optimiser pour lui ; nous le traitons sérieusement mais nous ne bâtissons pas la stratégie dessus.

## 2. Matrice sujets × défis

● = lien naturel (le défi découle du sujet) · ◐ = faisable sans forcer · ○ = plaqué · ✕ = incompatible/hors de portée.

| Défi | Musée | Explorateur | Surfeurs | Remarque |
|---|---|---|---|---|
| Data Detective | ◐ (fiabilité des sources) | ● (le score « coup de chaleur » repose-t-il sur un capteur fiable ?) | ● (données collaboratives avec doublons/erreurs) | exige source, règle, rejeu, décision tracée |
| Conforme by design | ○ (peu de données) | ◐ (données physiologiques, GPS) | ● (lieu + symptômes = données sensibles) | rédaction + mesure d'audience |
| Ctrl+Alt+Lab | ○ (capteur de conservation) | ● (robots QrX16 / CH2019, capteurs du camp) | ● (bouée-capteur de qualité de l'eau) | France uniquement ; 2 h |
| Getlink (hors-ligne) | ○ | ● (désert sans réseau) | ● (plage / eau sans réseau) | demande FR/EN + quiz hors-ligne |
| GreenSkill | ◐ | ◐ | ◐ | indépendant du sujet, s'applique à notre code |
| IA qu'à demander (MCP) | ◐ | ◐ | ● (« où surfer demain sans pollution ? ») | exige un petit serveur |
| Bug dans la matrice | ● (le musée a des « souvenirs qui s'effacent ») | ◐ (capteur qui ment) | ◐ (données de démo incohérentes) | doc d'explication à fournir |
| Mascotte | ● (guide) | ● (robot QrX16) | ◐ | front seul, 3 situations + réglage |
| Copilote Responsable | ◐ | ● | ◐ | clé API côté serveur obligatoire |
| Info ou intox | ● | ○ | ○ | module d'analyse de texte |
| Cyber Escape | ● | ◐ | ○ | 2-3 énigmes |
| All in UX (casino+IA) | ○ | ○ | ○ | 98 équipes ; mécanique + IA utiles |
| curl-moi ça | ◐ | ◐ | ◐ | fonction serveur ; 100 € |
| Débranchez le serveur (P2P) | ○ | ◐ (explorateur ↔ QG) | ◐ (carte collaborative) | difficile, risqué |

## 3. Classement des sujets

Notes sur 5 (5 = favorable). Pondération indiquée ; les notes sont notre jugement [RECO], pas des faits.

| Critère (poids) | Musée | Explorateur | Surfeurs |
|---|---|---|---|
| Potentiel de victoire (×3) : lisibilité de ce qui est jugé, concurrence | 2 | 3 | 4 |
| Originalité atteignable (×2) | 3 (beaucoup d'équipes feront un musée) | 4 | 4 |
| Qualité visuelle atteignable (×2) | 5 | 4 | 4 |
| Difficulté technique (×2, 5 = facile) | 4 | 2 | 4 |
| Temps de réalisation (×2, 5 = court) | 3 (rédaction) | 2 | 4 |
| Compatibilité 5 débutants (×2) | 3 | 3 | 4 |
| Travail en parallèle (×2) | 4 | 4 | 4 |
| Nombre de prix visables, naturellement (×3) | 2 | 5 | 4 |
| **Total (/ 90)** | **55** | **64** | **72** |

**Classement :**
1. **Surfeurs 2020 — recommandé.** Cahier des charges lisible, deux publics (surfeur / Surfrider) qui donnent deux « vues » à concevoir, données simples, aucune dépendance matérielle ; contient naturellement Data Detective, Conforme, Ctrl+Alt+Lab, hors-ligne et MCP. Risque principal : tomber dans le formulaire + dashboard ; on le traite par la direction artistique ([CONCEPT.md](CONCEPT.md)).
2. **Explorateur 2018 — deuxième choix.** Meilleure compatibilité défis (7-8 liens naturels) mais **trop de modules** pour 5 L1 en 13 h (météo, check-lists, alertes, vigilance, QG) et risque « dashboard » maximal. À prendre si les organisateurs répondent que l'ergonomie du sujet est jugée sérieusement.
3. **Musée 2026 — déconseillé, avec les réserves suivantes.** Ce n'est pas un mauvais sujet : c'est celui où l'on **sait le moins ce qui sera récompensé**, où l'on est **probablement le plus nombreux** [HYPOTHÈSE, aucune statistique publiée], où le travail réel est **éditorial** (inventer et écrire des faits cohérents sur 20 ans) et où les deux défis les plus rentables liés à des données (Conforme, Ctrl+Alt+Lab) se plaquent. Nous ne l'écartons pas par rejet de l'idée : l'idée de « fiabilité de l'information » réapparaît telle quelle dans Surfeurs via Data Detective.

**Ce qui nous ferait changer d'avis** (réponse des organisateurs, voir ANALYSE_SUJETS §0) : si les trois sujets sont jugés dans un même classement par un jury qui valorise avant tout l'originalité visuelle, le Musée remonte (visuel 5/5). Si un seul sujet est autorisé et que le sujet 2018 est jugé par ses porteurs, l'Explorateur remonte. Sinon : Surfeurs.

## 4. Sélection des défis (5 maximum)

Méthode : on ne retient pas un défi parce qu'il est facile, mais parce que **valeur × probabilité de gagner × lien naturel / coût** est favorable. Indice heuristique [HYPOTHÈSE] = (valeur moyenne d'un lot du podium × nb de lots) / nb d'équipes inscrites, à qualité égale entre équipes ; il ne mesure **pas** notre niveau, seulement la « rareté » du podium. Il est volontairement grossier.

| Défi | Valeur podium | Équipes | Indice | Temps | Fit Surfeurs | Verdict |
|---|---|---|---|---|---|---|
| Ctrl+Alt+Lab | 125/100/75 € par équipe (25/20/15 × 5) + trophée | 14 | ~21 | 2 h | ● | **RETENU** |
| GreenSkill | 600 € (1 équipe) | 28 | ~21 | 3 h | ◐ | **RETENU** |
| Data Detective | 300 € (1 équipe) | 17 | ~18 | 2,5 h | ● | **RETENU** |
| Conforme by design | 150/100/50 € | 23 | ~13 | 4 h | ● | **RETENU** |
| Getlink | goodies + entretien de stage prioritaire | 10 | non chiffrable (3 lots sur 10 équipes) | 3 h | ● | **RETENU** (5ᵉ) |
| IA qu'à demander (MCP) | 600 € (1 équipe) | 55 | ~11 | 4 h + serveur | ● | **Remplaçant n°1** |
| Bug dans la matrice | 200 € | 32 | ~6 | 1,5 h | ◐ | **Remplaçant n°2** |
| Mascotte | 150 € | 45 | ~3 | 3 h | ◐ | Remplaçant n°3 |
| Débranchez le serveur | 150/100/50/50 € | 16 | ~22 | 6 h+ | ◐ | **Abandon** : indice élevé mais coût et risque WebRTC |
| EROOM | 128/64/32 € | 8 | ~28 | 4 h | ✕ | **Abandon** : incompatible avec navigation libre |
| TPS (Toyota) | 250 € + veste + mentorat (1er) | 28 | ~9 | 4 h | ◐ | **Abandon** : Quality Gate bloquant, inscription préalable par issue GitHub |
| All in UX (CGI) | 500/200/100 € | 98 | ~8 | 5 h | ○ | **Abandon** : 98 équipes, IA + casino à justifier |
| Making-of, Pitch, Café-logs, Red Bull, dRAMe, Cyber Escape, curl, Copilote, Info ou intox | voir ANALYSE_DEFIS | — | — | — | — | **Abandon** (lots faibles, ou livrable hors de portée, ou plaqué) |
| Casse-site, Dédale, Pingouin, D, PHP, Televora, DocAgent, Jour 1, Frugal AI, Decathlon, Litha, Brandak | — | — | — | — | — | **Abandon** (voir ANALYSE_DEFIS §2) |

**Les 5 défis déclarés : Data Detective · Conforme by design · Ctrl+Alt+Lab · GreenSkill · Getlink (Mission sous la Manche).**

Pourquoi cette combinaison est cohérente (et pas 5 projets) :
- **Une seule donnée alimente trois défis** : les sessions et observations de l'app. Data Detective contrôle un chiffre calculé dessus ; Conforme qualifie les traitements de ces mêmes données ; la bouée Ctrl+Alt+Lab produit la mesure d'eau qui complète les observations.
- **Une seule exigence technique transverse** : tout fonctionne sans appel à un tiers non déclaré et hors-ligne → c'est à la fois Getlink (mode dégradé) et Conforme (aucun traceur caché) et ça allège la page (GreenSkill).
- **GreenSkill est le défi « indépendant »** (une personne, des fichiers texte) : il ajoute un prix potentiel de 600 € sans toucher au site.

Mise en correspondance avec les critères officiels (à vérifier au fil de l'eau avec la checklist de ROADMAP) :

| Défi | Critères officiels à satisfaire | Où dans l'app |
|---|---|---|
| Data Detective | source/règle consultable ; rejeu d'une incohérence avec avant/après ; accepter ou laisser à vérifier, motif consultable ; intégration au projet | page Surfrider, bloc « Pourquoi ce chiffre ? » |
| Conforme | mentions + politique propres au site ; 2 boutons de partage ; mesure d'audience qui fonctionne ; aucun traceur avant choix ; PDF 4 p. avec registre ; visite témoin | pages légales, bouton de partage de l'affiche, `/stats` |
| Ctrl+Alt+Lab | identité de l'objet ; données simulées crédibles ; live ; réaction au seuil ; bouton « Simuler un dépassement » | page `/sonde` + widget sur l'accueil |
| GreenSkill | un skill qui détecte et corrige du code sur-consommateur, appliqué à notre code | dossier `.claude/skills/greenskill-analyser/` |
| Getlink | mode hors-ligne/dégradé ; 5 événements (remous, tunnel/sombre, anglais, français, pause famille) ; messages clairs ; intégration | bouton « Traversée » + service worker |

## 5. Ce que nous n'avons pas pu vérifier (donc pas affirmé)

- Le nombre d'équipes par sujet et la répartition des sujets entre équipes.
- Les barèmes de GreenSkill, Getlink (non pondéré), Data Detective (non pondéré) : nous visons **tous les critères cités** plutôt qu'un barème inventé.
- L'éligibilité de notre site pour Ctrl+Alt+Lab (« sites situés en France »).
- La manière de déposer le lien final pour chaque défi.
- Les règles IA 2026.
