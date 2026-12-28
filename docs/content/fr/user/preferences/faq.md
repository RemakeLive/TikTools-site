---
title: "Questions fréquentes"
docId: "user.preferences.faq"
translationKey: "user.preferences.faq"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "b9fa2c3ff8a6342c573d59779c0810fd8753991ec0e7703542f9efd389b832df"
translationRevision: "4dc98f02afffee922b9f0564646824d5b2583314a939e951f59dbccf30d85d08"
order: 40
---

# Questions fréquentes {#frequently-asked-questions}

## Avant de commencer {#goal-and-prerequisites}

[prérequis](../requirements.md)

## La connexion Cloud connecte-t-elle TikTok ? {#does-cloud-sign-in-connect-tiktok}

Non. Ouvrez [Connexions](../live/connections.md), choisissez le créateur et cliquez sur **Se connecter**. Si TikTok exige un cookie, utilisez uniquement le champ masqué de l’application de bureau.

## Pourquoi un flux connecté est-il vide ? {#why-is-a-connected-feed-empty}

**Tous** → **Reprendre le défilement automatique** → **Connexions**

Effacez la recherche et vérifiez la connexion.

## Les statistiques concernent-elles uniquement cette session ? {#are-statistics-only-for-this-session}

| Portée | Résultat |
| --- | --- |
| Bureau | [Statistiques](../points/statistics.md) · **Personnalisée** |
| Navigateur | Session en cours uniquement |

## Où se trouvent les modèles, variables et classements ? {#where-are-templates-variables-and-rankings}

- [Modèles et profils](../automations/templates.md)
- **Automatisations** → **Variables** → [Réutiliser et examiner les variables d’exécution](../automations/variables.md)
- **Points** → [Comprendre les classements et compétitions](../points/rankings.md)

## L’enregistrement synchronise-t-il tout ? {#does-saving-synchronize-everything}

Bureau → [Modifications](../cloud/changes.md)

Vérifiez chaque collection avant de la partager. Les profils web sont enregistrés dans votre compte.

## Les tests sont-ils sans effet, et les importations s’exécutent-elles immédiatement ? {#are-tests-harmless-and-do-imports-run-immediately}

Pour ce test, associez uniquement `core.log` et utilisez des données fictives. Audio, HTTP et plugins peuvent produire des effets réels.

[core.log](../automations/first-rule.md) → [Importer des modèles et gérer les profils](../automations/templates.md)

Vérifiez les activations avant l’importation ou le changement de profil.

## En cas d’échec {#expected-result-and-recovery}

[sauvegardes](backups.md) · [rapport de diagnostic](troubleshooting.md)
