---
title: "Lire et examiner le flux LIVE"
docId: "user.live.feed"
translationKey: "user.live.feed"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e6baa6972a22c3d56e9b7e7da61c40d192208e571ca9e7f5d95a329eb854abea"
translationRevision: "6903b77c4c0b28844bbf3fab93a7320c26be35aa119aa0f358a23eda9c158988"
order: 20
---

# Lire et examiner le flux LIVE {#read-and-inspect-the-live-feed}

## Essayer ici {#goal-and-prerequisites}

[connexion LIVE](connections.md) → **Activité en direct** → **Chat** → `Luna`

<DemoFrame scenario="feed" locale="fr" title="Démo : flux" />

## Examiner l’activité {#inspect-activity}

<DocSteps>

1. **Suspendre le défilement automatique** → Le défilement s’arrête. Les événements et règles continuent.
2. Sélectionnez un événement pour ouvrir son inspecteur.
3. Sélectionnez le nom ou l’avatar d’un spectateur pour examiner son profil suivi.
4. **Tous** → **Reprendre le défilement automatique**

</DocSteps>

## Vérifier le résultat {#expected-result-and-status}

Vérifiez l’événement et le spectateur. Sans badge, le rôle peut être inconnu.

[Statistiques](../points/statistics.md)

## En cas d’échec {#recovery}

Si le flux est vide, retirez les filtres, reprenez le défilement et vérifiez l’état de connexion. Une salle calme peut fonctionner normalement. La reconnexion au même créateur conserve le contexte ; changer de créateur le modifie. **Vider le flux** vide le flux de travail sans réinitialiser les points ou les statistiques. Examinez les indicateurs de perte via les [diagnostics](../preferences/troubleshooting.md), sans supposer que toutes les lignes manquantes à l’affichage sont des événements distants perdus.

## Détails et limites {#operational-details}

<details>
<summary>Rôles et historique</summary>

Les lignes de chat, de chat d’émoticônes et de cadeaux peuvent afficher les badges **MOD** ou **SUB** lorsque TikTok indique que leur auteur est modérateur ou abonné du créateur actuel. Une ligne sans badge ne prouve pas l’état inverse, car la plateforme peut omettre une valeur inconnue. Les filtres d’automatisation peuvent inspecter `event.user.isModerator` et `event.user.isSubscriber` ; une valeur `null` ou absente signifie inconnu, pas faux.

Cette version conserve au plus 300 événements affichés et en prépare jusqu’à 900 en attendant la présentation. Elle retire d’abord la plus ancienne ligne autre qu’un cadeau, puis les cadeaux seulement lorsqu’il ne reste aucun autre type. Un cadeau ancien peut donc survivre à un chat récent. Suspendre le défilement n’arrête pas l’entrée et ne garantit pas la conservation. Les filtres ne récupèrent pas les lignes retirées ; une perte ne permet pas de rejouer points ou actions.

</details>
