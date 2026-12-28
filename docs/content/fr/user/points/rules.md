---
title: "Configurer les règles de points"
docId: "user.points.rules"
translationKey: "user.points.rules"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "ca0d6c1387483c298255d18520d0f830f6334ad72a897d17a9024af98db176bb"
translationRevision: "709c9a3ac6875ef841343d5457319ac23900dcebd4f7711b5611c26d50bf172d"
order: 10
---

# Configurer les règles de points {#configure-point-rules}

## Tester un message {#goal-and-prerequisites}

**Points** → **Règles de points** → **Messages du chat** → 1

<DemoFrame scenario="points" locale="fr" panel="points" title="Essayer les règles de points et les soldes des spectateurs" />

## Définir la politique d’attribution {#set-the-earning-policy}

<TourFrame id="points" locale="fr" title="Guide interactif : Points" />

| Réglage | Exemple |
| --- | --- |
| **Nom de la monnaie** | `Stars` |
| **Messages du chat** | 1 |
| **J’aime** | 0.1 |
| **Bonus d’abonné** | 0 % |
| **Points par niveau** | 100 |

**Enregistrer les règles** → **Règles enregistrées**

## Vérifier le résultat {#expected-result-and-status}

Connectez-vous via [Connexions](../live/connections.md), observez un nouveau message dans le [flux](../live/feed.md), puis utilisez **Actualiser le classement** et recherchez ce spectateur.

| Test | Résultat |
| --- | --- |
| **Messages du chat** | 1 × 1 = **+1** |
| **J’aime** | 10 × 0.1 = **+1** |

<DocCallout title="Comparez le solde obtenu" tone="info">

Une automatisation attribuant aussi des points peut ajouter une seconde attribution. Vérifiez les sources activées et les automatisations actives si un spectateur reçoit davantage que le point attendu pour un message isolé.

</DocCallout>

## En cas d’échec {#recovery}

Vérifiez d’abord l’interrupteur de la source, le taux enregistré et l’identifiant du spectateur. Les commandes de réinitialisation sont verrouillées pendant les connexions LIVE actives ou occupées. Déconnectez-vous avant une réinitialisation prévue, lisez sa confirmation et conservez une [sauvegarde avec l’application fermée](../preferences/backups.md) avant d’effacer les soldes accumulés.

## Réinitialiser les points {#operational-details}

<DocCallout title="Comprenez la portée de la réinitialisation" tone="warning">

Le menu d’une ligne remet un spectateur à 0 point et au niveau 1 et ajoute un marqueur de réinitialisation. **Réinitialiser tous les points** touche tous les spectateurs enregistrés dans cette installation, tous créateurs confondus : soldes à 0, niveaux à 1 et suppression de l’historique des transactions de points. Les fiches des spectateurs et les compteurs cumulés restent présents ; le flux et les Statistiques ne sont pas effacés. Déconnectez le LIVE, sauvegardez l’application fermée et vérifiez la portée avant de confirmer.

</DocCallout>

<details>
<summary>Taux et ajustements</summary>

Les taux des cadeaux et mentions J’aime utilisent les quantités reçues. Par exemple, une contribution de `10` mentions J’aime à `0.1` point chacune donne `1` point avant tout bonus applicable. Une ligne affichée dans le flux ne correspond pas forcément à une unité de contribution. Changer les taux définit la politique des attributions suivantes ; cela ne recalcule pas le passé.

Les ajustements manuels positifs appliquent le bonus d’abonné enregistré : +100 avec un bonus de 50 % accorde +150 à un abonné. Un ajustement de −100 n’applique pas ce bonus ; le solde reste au minimum à zéro. Vérifiez le solde final plutôt que de supposer que la variation saisie est exacte. La recherche du tableau porte seulement sur son instantané des 100 premiers ; une absence ne prouve pas l’absence de fiche enregistrée.

</details>

## Opérations en ligne de commande {#command-line-operations}

<details>
<summary>Afficher les commandes et options</summary>

[référence complète des commandes](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-points.fr.md-->

</details>
