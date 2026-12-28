---
title: "Examiner les changements par domaine"
docId: "user.cloud.changes"
translationKey: "user.cloud.changes"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "24e7a503001f5ebf207593019937b5b80d2cd47ba024cb494c81516ca42b0728"
translationRevision: "d4bbf86e84ec1e1b62ced97b857b112cbc1dc20162df27624833bca6520ee700"
order: 20
---

# Examiner les changements par domaine {#review-changes-by-area}

## Essayer ici {#goal-and-prerequisites}

**Automatisations** → **Événements** → **Modifications**

<TourFrame id="changes" locale="fr" title="Démo : Cloud" />

## Examiner Events et Actions localement {#review-events-and-actions-locally}

Lisez l’avis : ce domaine compare les définitions actuelles à une référence conservée sur cet appareil. La première visite chargée initialise cette référence ; il est donc normal qu’elle puisse n’afficher aucun changement.

<DocSteps>

1. Sélectionnez un enregistrement ajouté, modifié ou supprimé et examinez les valeurs avant/après.
2. Choisissez **Marquer comme vérifié** uniquement pour faire de la section actuelle la nouvelle référence locale. Cela ne téléverse pas les définitions et n’approuve pas l’exécution déléguée.

</DocSteps>

[Sauvegarder et restaurer le travail local](../preferences/backups.md)

Utilisez **Rétablir la version synchronisée** uniquement pour restaurer la référence. Pour un nouvel enregistrement, la réinitialisation le supprime ; pour un enregistrement modifié/supprimé, elle restaure la définition conservée. Enregistrez d’abord une exportation si nécessaire.

## Examiner Variables et Plugins explicitement {#review-variables-and-plugins-explicitly}

| Portée | Résultat |
| --- | --- |
| **Variables** | [Variables](../automations/variables.md) → [compte connecté](account.md) |
| **Plugins** | Vérifiez les plugins sélectionnés et les réglages en attente avant la synchronisation. |
| [bibliothèque et de l’éditeur](../overlays/index.md) | Enregistrer une révision |

## Résoudre une modification de la bibliothèque du propriétaire {#resolve-an-owner-library-change}

<DocSteps>

1. Lisez la ligne d’opération en haut (par exemple, Importer le profil) et les cartes avant/après. Le texte indique combien d’événements et d’actions sont concernés ; ils sont appliqués ensemble comme une opération atomique. Un nouvel enregistrement peut être renommé avant d’être sauvegardé.
2. Choisissez **Appliquer les modifications examinées** pour confirmer. Changer de profil ne modifie que les enregistrements activés : ceux qui sont hors du profil sélectionné sont désactivés, pas supprimés.

</DocSteps>

## En cas d’échec {#expected-result-status-and-recovery}

Ne créez pas d’opération de remplacement pour contourner un résultat non confirmé ; lisez d’abord la bibliothèque actuelle.

| Où | Action |
| --- | --- |
| **Lire la bibliothèque actuelle** | **Utiliser cette bibliothèque examinée** |
| Déjà envoyé | **Garder le résultat d’origine et fermer** |

## Détails de fonctionnement {#operational-details}

<details>
<summary>v1 → v2</summary>

Avant préparation/migration v1 → v2, sauvegardez et coordonnez les versions compatibles sur tous les appareils. Dans setup, préparez, vérifiez la compatibilité et prévisualisez ; examinez sélections, attentes, conflits et éléments uniquement v1 sans les supposer synchronisés. Exiger l’en-tête d’époque est irréversible pour les écritures v2 du compte et peut refuser les anciens appareils. Un timeout de barrière est ambigu ; la répéter avance encore l’époque. Actualisez état époque/migration et aperçu avant d’agir. Lire l’époque ne prouve pas la fin des anciennes écritures.

Pour les événements et les actions, la comparaison est locale. Si celle des variables ou des plugins expire, rechargez-la et vérifiez le compte et la révision. S’il manque un plugin, vérifiez l’inventaire et relancez l’aperçu. En cas de doute, conservez l’identifiant et consultez l’historique. Vérifiez les données initiales et la révision en ligne. Reprendre cet examen n’envoie aucune modification. Si le résultat reste inconnu, arrêtez-vous sans répéter l’opération.

</details>
