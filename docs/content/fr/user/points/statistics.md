---
title: "Consulter les statistiques sur plusieurs dates"
docId: "user.points.statistics"
translationKey: "user.points.statistics"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6f1793a73e4216e7aab714879acc299f7057086fa9735d81b8fe8ddaa9e13bb2"
translationRevision: "194609df694b623e6248163a64c9f3e4d2831dd7e2676079bafdca13bf62f7bc"
order: 20
---

# Consulter les statistiques sur plusieurs dates {#review-statistics-across-dates}

## Essayer ici {#goal-and-prerequisites}

[Connexions](../live/connections.md) → **Statistiques** → **Vue d'ensemble**

<DemoFrame scenario="analytics" locale="fr" title="Démo : statistiques" />

## Interroger la période enregistrée {#query-the-recorded-period}

<TourFrame id="analytics" locale="fr" title="Guide interactif : Analytique" />

<DocSteps>

1. Bureau → Identifiant du créateur → **Aujourd’hui** / **7 jours** / **30 jours** / **90 jours**
2. Lisez la période affichée et le nombre de sessions avant de comparer les résultats.
3. **Vue d'ensemble** → **Cadeaux**
4. **Spectateurs** → **Rechercher des contributeurs…**
5. **Sessions**

</DocSteps>

## Vérifier le résultat {#expected-result-and-status}

| Portée | Résultat |
| --- | --- |
| Bureau | Totaux enregistrés par créateur et date |
| Navigateur | Session LIVE en cours, jusqu’à la déconnexion |
| **Points** | [taux d’attribution](rules.md) |

## En cas d’échec {#recovery}

Si les données semblent absentes, effacez la recherche de contributeur, élargissez la période, confirmez le créateur et actualisez. Après une erreur de l’hôte, conservez son code de diagnostic et réessayez une fois la connexion rétablie. Effacer le flux ne supprime pas les statistiques. Un nouveau répertoire de données n’a aucun historique antérieur ; utilisez des [sauvegardes](../preferences/backups.md) pour déplacer une installation.

## Détails et limites {#operational-details}

<details>
<summary>Mode de fonctionnement</summary>

La page actuelle appelle l’opération native `analytics.summary` avec un créateur et une période. Elle lit des agrégats persistants, y compris les sessions enregistrées précédemment ; elle n’est pas limitée aux événements encore conservés dans le flux actuel. La base analytique stocke des agrégats plutôt qu’une transcription des discussions.

L’onglet **Statistiques** affiche les 10 principaux contributeurs du créateur pour la période choisie. La recherche filtre ce sous-ensemble, sans rechercher tous les spectateurs. Ces agrégats persistants ont une période et une unité différentes des diamants/likes de la session et des soldes de points. Conservez créateur, dates et mesure lors des exports et comparaisons.

</details>
