---
title: "Importer des modèles et gérer les profils"
docId: "user.automations.templates"
translationKey: "user.automations.templates"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "21980d7265394aee9c2a9f676bd6f94e4b8ece3679bd2d4510bcb32eff04a414"
translationRevision: "55255a2412224904fd9b7962cca314910ec24762cdbf135dffc57527a2557c43"
order: 50
---

# Importer des modèles et gérer les profils {#import-templates-and-manage-profiles}

## Essayer ici {#goal-and-prerequisites}

**Automatisations**

<DemoFrame scenario="automation" locale="fr" panel="automation" title="Essayez l'espace des automatisations" />

## Choisir le bon outil {#choose-the-right-surface}

| Fichier | Contenu |
| --- | --- |
| `.tiktemplate.json` | **Événement** → **Actions** |
| `.tikprofile.json` | Ensemble de modèles |

## Examiner et importer {#review-and-import}

<TourFrame id="automationTemplates" locale="fr" title="Guide interactif : Modèles de règles" />

<DocSteps>

1. Ouvrez la boîte de dialogue d’importation voulue et choisissez un fichier ou collez du JSON pris en charge. Vérifiez le nom préparé et la source avant de poursuivre.
2. Pour un modèle, examinez le déclencheur, les types d’action et les paramètres. Pour un profil, examinez aussi le nombre d’entrées et les paramètres communs.
3. Remplacez les destinations d’exemple, chemins de médias et identifiants de spectateurs par des valeurs adaptées à votre configuration. Ne collez pas d’identifiants secrets dans un fichier destiné au partage.
4. Vérifiez chaque interrupteur avant de valider. Si `enabled` manque, l’élément peut être activé.
5. Appliquez/importez explicitement et attendez le résultat.
6. Commencez par un test limité au journal ou examinez d’abord les définitions. Les tests HTTP, audio, points ou plugins peuvent exécuter des effets.
7. Avant de confirmer un profil, examinez l’activation de ses membres et la désactivation des autres, y compris éléments isolés et membres précédemment désactivés.

</DocSteps>

## Vérifier le résultat {#expected-result-and-status}

Les paramètres tels que <code v-pre>{{ params.giftName }}</code> sont résolus lors de l’application du modèle. Les références d’exécution telles que <code v-pre>{{ event.user.uniqueId }}</code> restent présentes pour chaque événement, tandis que les [variables globales](variables.md) fournissent des valeurs enregistrées partagées lors de l’exécution.

## En cas d’échec {#recovery}

Pour du JSON invalide, utilisez les erreurs d’analyse indiquées et le type de document attendu ; renommer un fichier JSON quelconque ne le convertit pas. En cas de conflit de révision, actualisez la bibliothèque enregistrée avant de réappliquer. Conservez le profil fonctionnel exporté et consultez les [sauvegardes](../preferences/backups.md) pour les données que l’exportation de profil n’inclut pas.

## Détails et limites {#operational-details}

<details>
<summary>Importation et activation</summary>

L’import manuel de modèle enregistre d’abord un document de catalogue ; son application crée actions/événements liés. Le parseur utilise true si `enabled` manque et l’application conserve ces valeurs. L’import manuel de profil prépare ses entrées pour revue propriétaire. Le catalogue Cloud stocke des modèles ; un profil Cloud prépare une mutation avec provenance. Ni origine ni aperçu réussi ne garantissent une désactivation universelle. Examinez comparaison finale et états enregistrés. En CLI, utilisez explicitement `tiktools template import file.tiktemplate.json --disabled` ou `tiktools template profile-import file.tikprofile.json --disabled`.

Changer de profil modifie l’activation : la confirmation active les membres du profil cible et désactive toutes les actions/événements hors profil, y compris les éléments isolés. Des membres précédemment désactivés peuvent être activés. Vérifiez les deux listes. Les effets exigent encore déclencheur, conditions et runtime ; le changement n’envoie pas de synchronisation Cloud à lui seul.

</details>

<details>
<summary>Modèles des plugins</summary>

Les plugins installés peuvent également contribuer des modèles de règles en lecture seule à ce catalogue. Ils sont fusionnés tant que le plugin est installé, activé et disponible, apparaissent à côté des modèles de l’hôte sans devenir des copies appartenant à l’utilisateur, puis disparaissent lorsque le plugin est désactivé ou désinstallé. Gérez-les par le plugin plutôt qu’en supprimant un modèle personnalisé. Sous 600 px de largeur, les cartes de modèles se réduisent à leurs icônes ; utilisez la recherche ou élargissez la fenêtre pour comparer leurs descriptions.

</details>

## Opérations en ligne de commande {#command-line-operations}

<details>
<summary>Afficher les commandes et options</summary>

[référence complète des commandes](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-template.fr.md-->

</details>
