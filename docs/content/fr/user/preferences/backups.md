---
title: "Sauvegarder et restaurer le travail local"
docId: "user.preferences.backups"
translationKey: "user.preferences.backups"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fdd61ff0ec05b8e7a129025689ca9d1dc95b56a8160b8fcfe2574fa28caa6603"
translationRevision: "b018de13dd1c1ca7f19a86b8b010ab749a24bc287810d63b1ccf8018715da099"
order: 20
---

# Sauvegarder et restaurer le travail local {#back-up-and-restore-local-work}

## Avant de commencer {#goal-and-prerequisites}

Exportez les profils dans l’application, puis fermez RemakeLive Studio avant de copier son dossier de données.

[sauvegardes cloud](../cloud/account.md#back-up-to-your-account)

## Exporter les définitions réutilisables {#export-reusable-definitions}

| Exporter | Fichier |
| --- | --- |
| **Automatisations** · Profil actif | `.tikprofile.json` |
| [Importer des modèles et gérer les profils](../automations/templates.md) | `.tiktemplate.json` |

Examinez le fichier exporté avant de le partager. Les modèles peuvent contenir des destinations et valeurs de configuration. L’exportation d’un profil ne copie ni les soldes, ni les statistiques, variables d’exécution, fichiers multimédias ou identifiants de compte.

## Copier les données locales {#copy-the-local-data}

| Système | Dossier de données |
| --- | --- |
| Windows | `%LOCALAPPDATA%\TikTools` |
| Linux | `${XDG_DATA_HOME:-~/.local/share}/TikTools` |

<DocSteps>

1. Arrêtez l’activité LIVE et tout service de collaboration, puis quittez RemakeLive Studio normalement. Attendez que l’hôte ait cessé d’écrire.
2. Copiez la racine et les répertoires de données, plugins, plugin-data et plugin-store redéfinis séparément dans un dossier de sauvegarde daté. Copiez tout le répertoire de base de données fermée, y compris les fichiers annexes SQLite présents, plutôt que de sélectionner un seul fichier `.db`.
3. Conservez séparément les fichiers audio référencés : les actions audio gardent des chemins plutôt que d’importer les octets des sons. Notez la version de l’application et les emplacements personnalisés avec la sauvegarde.
4. Protégez la copie car la configuration locale peut contenir des valeurs privées. L’authentification Cloud réside dans le coffre d’identifiants du système d’exploitation et n’est pas transportée par cette copie de dossier.

</DocSteps>

## Restaurer et vérifier {#restore-and-verify}

<DocSteps>

1. Conservez le dossier actuel à part pour pouvoir le restaurer.
2. Restaurez la copie avec RemakeLive Studio fermé. Ouvrez une version compatible.
3. Profil actif → **Points** → **Variables** → [Configurer les sons et la synthèse vocale](../plugins/audio.md)

</DocSteps>

## En cas d’échec {#expected-result-status-and-recovery}

Les copies réalisées avec l’application fermée et les outils d’importation/exportation nommés sont des méthodes de récupération disponibles, sans garantie universelle de restauration entre versions. Cloud Modifications n’est pas une sauvegarde complète. Si une version rejette les données restaurées, arrêtez-vous et revenez à la copie préservée ; réinstaller un ancien binaire n’annule pas une migration de base de données. Consultez les [mises à jour](../updates.md) et le [dépannage](troubleshooting.md).

## Chemins par défaut {#operational-details}

<details>
<summary>Dossiers personnalisés</summary>

Les chemins individuels priment sur `TIKTOOLS_HOME` : `TIKTOOLS_DATA_DIR` contient les bases, `TIKTOOLS_PLUGINS_DIR` les paquets, `TIKTOOLS_PLUGIN_DATA_DIR` leur état et `TIKTOOLS_PLUGIN_STORE_DIR` le magasin de paquets. `TIKTOOLS_LOG_DIR` et `TIKTOOLS_TEMP_DIR` choisissent journaux et fichiers temporaires. Les chemins relatifs dépendent du dossier de lancement. Avant sauvegarde, consultez `tiktools api call system.info --json` et notez les variables héritées ; copiez données/paquets/état avec l’hôte arrêté, y compris les WAL/SHM existants. Les journaux ne remplacent pas les bases.

`system.info` indique home/dataDir effectifs ; résolvez les autres dossiers depuis l’environnement réel de lancement de l’hôte, pas un autre terminal. Utilisez `system.health` pour ready/attentes analytiques et compteurs LIVE.

</details>
