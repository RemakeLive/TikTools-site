---
title: "Préparer la collaboration et l’accès des équipes"
docId: "user.cloud.collaboration"
translationKey: "user.cloud.collaboration"
locale: "fr"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "ff02ded7f2fab2315c93879c451c38ce7f031b273497698028283fb8a2adcc18"
translationRevision: "46d1bcf4b70f1e4776e61c908c73c934d392edd145747f5c6c2417704dd967ad"
order: 30
---

# Préparer la collaboration et l’accès des équipes {#prepare-collaboration-and-team-access}

## Avant de commencer {#goal-and-prerequisites}

[connexion Cloud](account.md) → **Plugins** → `tiktools.remote-control`

Utilisez deux comptes de test et un relais compatible. Commencez avec `observer`.

## Configurer l’accès distant {#configure-remote-access}

<DocSteps>

1. Installez et activez `tiktools.remote-control`, puis ouvrez sa page **Contrôle à distance**.
2. Créez une équipe et inscrivez **ce PC** comme hôte avec un nom d’appareil reconnaissable ; démarrez la liaison de relais et attendez que son état atteigne `ready`.
3. Créez une invitation et transmettez son jeton à usage unique par un canal de confiance. Une invitation n’est pas une session active approuvée.

</DocSteps>

## Préparer un appareil contrôleur {#prepare-a-controller-device}

<DocSteps>

1. Sur l’appareil contrôleur, connectez-vous avec son propre compte, inscrivez-le comme contrôleur et échangez le jeton d’invitation. Une demande en attente apparaît alors pour le propriétaire.
2. Examinez la demande en attente et le rôle demandé. N’approuvez que l’opérateur attendu ; l’autorisation reste `pendingHost` jusqu’à ce que la liaison de l’hôte la confirme.

</DocSteps>

## Vérifier le résultat {#expected-result-and-status}

Testez une lecture. Révoquez l’accès et vérifiez que cette lecture échoue ensuite.

## En cas d’échec {#recovery}

Pour des autorisations obsolètes, révoquez l’accès et vérifiez-le à nouveau après l’actualisation de la liaison. Pour des commandes non confirmées, consultez le résultat enregistré avant de réessayer. Arrêtez la liaison ou révoquez l’accès en terminant une session. Excluez les jetons d’invitation et les identifiants secrets des [rapports de diagnostic](../preferences/troubleshooting.md) publics.

## Détails et limites {#operational-details}

[rôles et confirmation](../../developer/collaboration.md#operational-details) · [Modes de connexion](../../developer/transports.md)

<details>
<summary>Mode de fonctionnement</summary>

Modifier une définition par délégation, adopter une définition en tant que propriétaire et approuver une exécution déléguée sont des décisions distinctes. Lisez la source enregistrée, les actions référencées et les permissions dans l’examen concerné. Un aperçu de définition seul n’autorise pas un effet.

Chaque commande distante passe par le contrôle de capacités de l’hôte (`remote.command.dispatch`, `remote.pair.list`, `remote.grant.list`, `remote.grant.revoke`, `remote.controller.ticket`) ; le plugin ne reçoit jamais d’API de contrôle ni de jeton complet. Un transport actif ou l’appartenance à une équipe ne donnent pas seuls d’accès natif. Observer privilégie la lecture ; moderator ajoute certains contrôles, automationEditor certaines éditions, custom exige une politique explicite revue. Aucun ne donne des scripts/effets illimités. Consultez [rôles et confirmation](../../developer/collaboration.md#operational-details) et [Modes de connexion](../../developer/transports.md) pour la frontière actuelle.

</details>
