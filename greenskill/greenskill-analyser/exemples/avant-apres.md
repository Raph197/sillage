# Exemple réel : le skill appliqué au code de Sillage

Cible : `src/` du projet Sillage (réponse au sujet « Surfeurs »). Machine : PC Windows de l'équipe, Node, mesures avec `performance.now()`. Tests du projet relancés après chaque correction (`npm test`, `npm run lint`).

## 1. Règle M4 / C1 : regroupement par spot en O(n²)

- **Où** : `src/features/surfrider/analyse.js`, fonction `resumeParSpot`.
- **Problème** : à chaque session, `bySpot.set(spot, [...(bySpot.get(spot) ?? []), s])` recopie tout le tableau du spot. Plus il y a de sessions, plus chaque tour coûte cher.
- **Correction** : créer le tableau du spot une fois, puis `push`.
- **Mesure** (script jetable, sessions synthétiques réparties sur 3 spots ; mêmes heures calculées avant et après : 1667/1667/1666, 6667/6667/6666 et 20000/20000/20000) :

| Sessions | Avant | Après |
|---|---|---|
| 5 000 | 13,1 ms | 6,1 ms |
| 20 000 | 124,6 ms | 22,5 ms |
| 60 000 | 3 115,5 ms | 78,2 ms |

  Le temps avant croît bien plus vite que le nombre de sessions (×12 sessions → ×238 de temps), le temps après reste proche de linéaire. Test de non-régression : `tests/anomalies-courtes.test.js` (20 000 sessions en moins de 500 ms) et les tests existants de `surfrider.test.js`.

## 2. Règle C3 : tout le formulaire se redessine chaque seconde

- **Où** : `src/pages/Session.jsx`.
- **Problème** : le minuteur (`setInterval` 1 s) mettait à jour l'état de la page entière : les 3 groupes de champs (≈ 20 champs) se redessinaient chaque seconde pendant toute la session de surf, donc le téléphone travaillait pour rien.
- **Correction** : le minuteur vit dans un petit composant `Chrono` ; seul son paragraphe se redessine. Le nettoyage de l'intervalle (règle M1) est conservé.
- **Mesure** : non chiffrée (pas de profileur de rendu lancé). Le nombre de rendus du formulaire par minute passe de 60 à 0 par construction ; à confirmer avec le profileur React si le jury le demande.

## Examiné et écarté

- `Conditions.jsx` (E1) : une requête par changement de spot, le serveur envoie `Cache-Control: s-maxage=900` et l'application a une copie de repli. Pas de cache supplémentaire côté navigateur : gain négligeable, complexité ajoutée.
- `useSonde.js` : relevé toutes les 2 s, 36 points recalculés à chaque tick (36 calculs de quelques opérations) : négligeable. Les minuteries sont nettoyées au démontage (M1 respectée) et le direct se met en pause à la demande.
- `affiche.js` : tri de 48 éléments maximum : négligeable.
