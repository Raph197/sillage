# Data Detective : texte de rendu

> À coller sur la plateforme de la Nuit de l'Info. Le lien du site et celui du dépôt sont à vérifier avant l'envoi.

## Liens

- Application : **https://sillage-mu-nine.vercel.app/surfrider** (le contrôle est en bas de page, bloc « Peut-on se fier au chiffre de La Torche ? »)
- Code source : **https://github.com/Raph197/sillage** (`src/features/surfrider/`, `src/store/decisions.js`, tests `tests/data-detective-rejeu.test.js`)

## Le résultat contrôlé

Le chiffre phare de l'espace Surfrider : **les heures d'exposition des surfeurs par spot** (254,8 h au total). Il sert à Surfrider pour savoir où les surfeurs sont le plus exposés à une pollution.

## Où trouver le contrôle, comment rejouer le cas (1 minute)

1. Ouvrir **/surfrider**. En haut, La Torche est marquée **« à trancher »** : 5 anomalies, son chiffre affiché est le chiffre brut (46,7 h).
2. Bloc « Peut-on se fier au chiffre de La Torche ? » → **Pourquoi ce chiffre ?** : règle de calcul, 24 sessions sources, anomalies surlignées et nommées en tête du tableau.
3. **Rejouer un cas d'incohérence** : choisir *Session envoyée deux fois*. Une copie d'une vraie session est ajoutée (ligne « rejouée »). Calcul brut 46,7 → 48,3 h, estimé après correction 33 → 33 h : le contrôle écarte le doublon. Les autres cas : *Heure de fin perdue* (donnée manquante : le brut compte 0 min, le contrôle impute la durée médiane du spot, donc **le chiffre corrigé monte** : 33 → 35 h), *Horloge décalée* (fin avant le début), *Chrono jamais arrêté* (14 h).
4. Revenir à *Données réelles*, choisir **Accepter la correction** ou **Laisser l'anomalie à vérifier**, saisir un motif (obligatoire), enregistrer.
5. Remonter : le total passe de **254,8 h à 241,1 h**, La Torche devient « corrigé ». Avec « à vérifier », le chiffre reste brut et signalé.
6. Le **journal des décisions** garde le choix, le motif, la date, les chiffres avant/après, les anomalies en cause et le statut de chaque décision.

## Ce qui va plus loin que l'attendu

- **La correction est proposée, jamais imposée** : le chiffre affiché ne change qu'après votre décision.
- **Les quatre familles d'erreur** (doublon, donnée manquante, incohérence, valeur aberrante) se rejouent sur n'importe quel spot, même sans anomalie.
- **Une donnée manquante ne s'efface pas, elle s'estime** : imputation par la médiane, et le corrigé peut dépasser le brut.
- **Une décision vaut pour une version des données** : chaque décision porte l'empreinte des sessions du spot. Si une nouvelle session arrive, la décision « ne s'applique plus » et le spot redevient « à trancher ». Une décision prise sur un cas rejoué reste au journal sans toucher le chiffre réel.
- **Journal scellé** : chaque décision contient le SHA-256 de son contenu et du sceau précédent, vérifié à chaque affichage. Pour le tester : outils de développement → Application → Local Storage → `sillage.decisions.v1`, modifier un motif, recharger. Le journal signale la rupture et la décision falsifiée cesse de piloter le chiffre. Retirer la dernière décision se voit aussi (un compteur cumulé est gardé à part). Limite assumée : tout reste sur l'appareil, et effacer le journal avec son compteur ne laisse pas de trace. C'est un témoin d'altération, pas un coffre-fort.

## Trois captures légendées

Fichiers à joindre tels quels : `docs/captures/` (JPEG, 800 × 654 px).

**Capture 1 : le résultat.** 254,8 h d'exposition affichées ; La Torche est « à trancher » : 5 anomalies, l'écart en attente apparaît en corail.

![Capture 1 : le résultat, La Torche à trancher](captures/data-detective-1-resultat.jpg)

**Capture 2 : l'incohérence rejouée.** Une session est renvoyée deux fois : le calcul brut gagne 1,6 h, le contrôle repère le doublon (ligne « rejouée ») et le chiffre corrigé reste à 33 h.

![Capture 2 : le doublon rejoué, repéré par le contrôle](captures/data-detective-2-incoherence.jpg)

**Capture 3 : la décision enregistrée.** Une décision « laissée à vérifier » sur le cas rejoué, et une « correction acceptée » sur les données réelles, avec leur motif, leur date et leur sceau. La décision sur le cas rejoué ne touche pas le chiffre réel.

![Capture 3 : le journal des décisions avec motifs et sceaux](captures/data-detective-3-decision.jpg)
