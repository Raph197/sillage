# Conforme by design : livrable (source du PDF, 4 pages maximum)

> Ce document décrit ce que **Sillage fait réellement** au 3/12/2026. Les champs marqués **[À COMPLÉTER]** dépendent du déploiement ou de l'équipe : ne rien rendre sans les avoir remplis. À exporter en PDF (≤ 4 pages) pour le jury. Aucun critère inventé : les points demandés viennent de la fiche officielle du défi (lue le 3/12).

## 1. Accès

- Site : **[À COMPLÉTER : URL Vercel]**
- Statistiques en lecture libre : **[URL]/stats** (aucun compte nécessaire) ; données brutes : **[URL]/api/stats**
- Visite témoin : ouvrir **[URL]/sonde** (page indiquée au jury), puis **[URL]/stats** : la ligne « Sonde » augmente de 1.

## 2. Registre des traitements (RGPD art. 30)

| Traitement | Finalité | Données | Base légale | Durée | Destinataires |
|---|---|---|---|---|---|
| Carnet de sessions | Fournir le service demandé | Spot, horaires, pseudo facultatif, fréquentation, observations, produits | Service demandé (art. 6.1.b) ; stockage strictement nécessaire (LIL art. 82) | Jusqu'à effacement par l'utilisateur | Aucun : reste sur l'appareil |
| Décisions Data Detective | Garder la preuve de ses choix | Choix, motif libre, date | Idem | Idem | Aucun |
| Préférences, session en cours | Reprendre le chrono, préremplir | Pseudo, spot, heure de début | Idem | Fin de session / effacement | Aucun |
| Mesure d'audience | Connaître la fréquentation des pages | Page et jour (compteur). Pas d'IP, d'identifiant, de cookie, de user-agent ni de référent | Intérêt légitime (art. 6.1.f) ; exemptée de consentement (mesure strictement anonyme, finalité limitée) | Compteurs agrégés | Upstash (sous-traitant) |
| Prévisions de houle | Afficher la mer | Coordonnées d'un spot choisi dans une liste fermée (aucune donnée visiteur) | Intérêt légitime | Cache 15 min côté serveur | Open-Meteo |
| Journaux techniques | Acheminer les requêtes | Adresse IP vue par l'hébergeur | Intérêt légitime (sécurité) | Selon l'hébergeur | Vercel Inc. (États-Unis) |

Responsable de traitement et contact : **[À COMPLÉTER]** (aussi dans `src/features/legal/tiers.js`).

## 3. Choix et justifications

- **Cookies : aucun.** Pas de bandeau de consentement, car il n'y a aucun traceur soumis à consentement. Le stockage local sert uniquement au service demandé (exemption art. 82). Refuser n'a donc rien à désactiver.
- **Mesure d'audience** : compteur maison (`api/hit.js`), une requête sans cookie ni référent par page vue (`credentials: omit`, `referrerPolicy: no-referrer`). Pages inconnues comptées « autres ». Pas de visiteurs uniques : sans identifiant, nous ne pouvons pas les compter, c'est un choix assumé.
- **Partage** : 3 réseaux (Facebook, LinkedIn, Bluesky) par **simples liens** ouverts au clic dans un nouvel onglet. Aucun script ni image de réseau n'est chargé avant : exemptés, rien à consentir.
- **Polices** auto-hébergées (Big Shoulders Display, JetBrains Mono, licence OFL) : aucune requête Google Fonts.
- **Prévisions** : appelées par notre fonction serveur, donc l'adresse IP du visiteur n'est pas transmise à Open-Meteo.
- **Droits** : sur `/confidentialite`, deux boutons exportent (JSON) et effacent toutes les données locales.

## 4. Sous-traitants et lieux d'hébergement

| Service | Rôle | Lieu |
|---|---|---|
| Vercel Inc. | Hébergement du site et des fonctions | États-Unis (région des fonctions : **[À VÉRIFIER]**) |
| Upstash | Compteurs de pages vues | **[À COMPLÉTER : région choisie à la création, viser l'UE]** |
| Open-Meteo | Données de houle (côté serveur) | **[À VÉRIFIER]** |
| Facebook, LinkedIn, Bluesky | Liens de partage (au clic) | Hors de notre contrôle |

## 5. Preuves

- Test automatique « aucun domaine non déclaré » (`tests/legal.test.js`) : échoue si le code contient une URL hors de la liste ci-dessus ; vérifie aussi qu'aucun `document.cookie` ni `@import` externe n'existe, et que la politique de confidentialité cite chaque service.
- Onglet Réseau du navigateur sur chaque page : **[À FAIRE sur le site déployé]**, capture jointe.
- Cookies : onglet Application → Cookies, vide : **[À FAIRE sur le site déployé]**.

## 6. Limites connues (à ne pas cacher)

- Informations d'éditeur et adresse de l'hébergeur à compléter avant tout rendu.
- Compteur non vérifié en ligne tant que Vercel et Upstash ne sont pas configurés.
- Interface traduite en anglais pour les écrans essentiels seulement (accueil, navigation, mode Traversée, quiz).
