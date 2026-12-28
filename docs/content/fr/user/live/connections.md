---
title: "Gérer les connexions LIVE"
docId: "user.live.connections"
translationKey: "user.live.connections"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e495a824f08528bfdc4b59f62d911562afa82a7cc365f69b184d7ac4e44c3437"
translationRevision: "13aff6a139d87e1c7b64a07a520a8663d1ecfb3b8d11a188e5e15b994ba5a3e6"
order: 10
---

# Gérer les connexions LIVE {#manage-live-connections}

## Essayer ici {#goal-and-prerequisites}

**Connexions** → `demo_creator` → **Se connecter**

<DemoFrame scenario="connection" locale="fr" panel="connection" title="Essayez le panneau de connexion LIVE" />

[installation de bureau](../installation.md) · [prérequis](../requirements.md)

## Fournisseurs LIVE {#providers}

**Connexions** → **Ajouter une plateforme** → Choisissez le fournisseur si plusieurs sont actifs.

## Connexion par identifiant {#connect-deliberately}

<TourFrame id="connection" locale="fr" title="Guide interactif : Connecter un créateur" />

<DocSteps>

1. **Connexions** → Identifiant du créateur
2. Commencez sans cookie. Désactivez la surveillance pour un essai direct.
3. **Se connecter** → **En direct** → [Activité en direct](feed.md)

</DocSteps>

Si le salon exige un cookie de session, utilisez uniquement le champ masqué sur ordinateur. Gardez le cookie secret.

## Vérifier le résultat {#expected-result-and-status}

<TourFrame id="feed" locale="fr" title="Guide interactif : Flux en direct" />

<TourFrame id="feedInspector" locale="fr" title="Guide interactif : Inspecteur du flux" />

<details>
<summary>Autres options</summary>

Après une connexion directe réussie, activez la surveillance pour attendre qu’un créateur passe en direct. L’attente et la vérification sont distinctes de la connexion établie. Arrêtez la surveillance avant de modifier un identifiant verrouillé. Sélectionner un créateur récent démarre une connexion ; cela ne remplit pas simplement le champ.

L’explorateur propose des salles découvertes, mais les résultats peuvent devenir obsolètes. Actualisez-les avant de supposer qu’une salle est toujours disponible. Les connexions des serveurs de plugins dans le panneau inférieur configurent leurs propres services ; un plugin connecté n’authentifie ni TikTok ni Cloud.

Les connexions directes, la surveillance et les commandes de connexion des plugins sont disponibles. La reconnexion au même créateur conserve le contexte du flux actuel ; changer de créateur ouvre un autre contexte. L’accès réel à TikTok dépend de la salle et de la session distantes ; un test local réussi ne le garantit pas.

</details>

## En cas d’échec {#recovery}

<TourFrame id="connectionRecovery" locale="fr" title="Guide interactif : Récupération de connexion" />

Pour une salle hors ligne, vérifiez que le créateur diffuse en direct. En cas d’erreur de session ou de limitation de débit, respectez la condition de nouvelle tentative indiquée. Cliquer plusieurs fois sur la reconnexion ne renouvelle pas l’authentification. Consultez le [dépannage](../preferences/troubleshooting.md) pour recueillir le composant en échec et l’heure sans exposer d’identifiants.

## Opérations en ligne de commande {#command-line-operations}

<details>
<summary>Afficher les commandes et options</summary>

[référence complète des commandes](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-live.fr.md-->

</details>
