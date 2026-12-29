---
title: "Comprendre les classements et compétitions"
docId: "user.points.rankings"
translationKey: "user.points.rankings"
locale: fr
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f9fada312e1b14d01b8a74f0a7b654ec2dade95617fee33b198353134da6c8d3"
translationRevision: "1ea6e35e06679b8d7842b6fde5f13ad3b66536c634c7ad1f89e13e34aa6e96e9"
order: 30
---

# Comprendre les classements et compétitions {#understand-rankings-and-competitions}

## Essayer ici {#goal-and-prerequisites}

[Points](rules.md) · [Activité en direct](../live/feed.md)

<DemoFrame scenario="points" locale="fr" panel="points" title="Essayez classements et points des spectateurs" />

## Utiliser la bonne vue {#use-the-right-view}

| Où | Action |
| --- | --- |
| **Points** | Recherchez un spectateur et triez par points, niveau ou identifiant. |
| **Activité en direct** | Comparez les classements par diamants et par mentions J’aime. |
| Source navigateur | [Habillages](../overlays/index.md) |

## Configurer un classement expérimental {#configure-an-experimental-ranking}

L’espace dédié **Classements et concours** est expérimental. Sa route d’interface est `#/rankings`, mais il est volontairement masqué dans la navigation principale et n’est pas restauré comme onglet de démarrage.

<details>
<summary>Autres options</summary>

Si votre environnement expose cet espace, commencez avec un créateur, une salle, un regroupement par utilisateur et une fenêtre de session. Ajoutez une métrique annoncée, telle que `live.like` / `like.count`, avec un poids de `1`. Fixez une limite de résultats modeste et créez la définition. Le formulaire prend aussi en charge des fenêtres glissantes et quotidiennes, avec des bornes explicites de durée ou d’événements, ou un décalage de fuseau horaire.

Lisez l’instantané obtenu avant d’introduire d’autres sources. La pause et la reprise affectent la collecte du classement ; la réinitialisation efface intentionnellement son état. Les options de compétition et les sources liées aux votes ont leurs propres règles de regroupement. Ne supposez pas qu’une réinitialisation des points réinitialise aussi une compétition, ni que tous les regroupements personnalisés fonctionnent avec toutes les métriques.

</details>

## Vérifier le résultat {#expected-result-and-status}

Un message peut rapporter des points sans ajouter de diamants ni de mentions J’aime. Vérifiez le salon et la période.

## En cas d’échec {#recovery}

Vérifiez le créateur, la salle, l’activation des sources, la fenêtre et l’état de pause lorsque les scores restent vides. Retirez les combinaisons source/regroupement non prises en charge plutôt que d’inventer des noms de champs. Préservez les données importantes par des [sauvegardes](../preferences/backups.md) avant toute réinitialisation, et incluez l’identifiant de définition et le code de diagnostic dans votre rapport.

## Détails et limites {#operational-details}

Le tableau Points demande 100 spectateurs et filtre/trie uniquement ces lignes. Actualiser ou trier par nom ne recherche pas toute la base. Les classements du fil affichent 10 lignes par session créateur/salle : diamants des cadeaux pour Général et quantités pour Mentions J’aime, avec un suivi limité à 5 000 spectateurs. Ils ne mesurent pas les points enregistrés. Comparez d’abord unités et périodes.

## Opérations en ligne de commande {#command-line-operations}

<details>
<summary>Afficher les commandes et options</summary>

[référence complète des commandes](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-ranking.fr.md-->

<!--@include: @/../.generated/cli-domain-competition.fr.md-->

</details>
