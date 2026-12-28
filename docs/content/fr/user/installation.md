---
title: "Installer sous Windows ou Linux"
docId: "user.start.installation"
translationKey: "user.start.installation"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "bfde662fa0d1a5901c516c3b916668fcd5d712be0b327b39f11736fa350a1b30"
translationRevision: "45e1ccd6b5935eb36403458d4a5cddefacd7c4c5a09bb9e6564b5be68be881bf"
order: 20
---

# Installer sous Windows ou Linux {#install-windows-or-linux}

## Avant de commencer {#goal-and-prerequisites}

[versions GitHub](https://github.com/RemakeLive/remakelive-studio/releases)

<DocRequirements title="Avant de commencer">

- Vérifiez les [prérequis système](requirements.md) et choisissez un paquet compatible avec votre ordinateur.
- Fermez toute instance de RemakeLive Studio en cours avant de remplacer l’application.
- Lisez les notes de version et conservez son fichier `SHA256SUMS.txt` pour vérifier le téléchargement.
- Avant d’essayer une autre version, sauvegardez le répertoire de données avec l’application arrêtée.

</DocRequirements>

## Choisir un paquet {#choose-a-package}

<DocTabs label="Choisissez votre système">

<template #windows>

| Paquet | Utilisation |
| --- | --- |
| `installer.exe` | Windows x86_64 · WebView2 |
| `ZIP` | Dossier portable |

[Suivre les instructions Windows](#windows)

</template>

<template #linux>

| Paquet | Utilisation |
| --- | --- |
| `installer.AppImage` | Linux x86_64 · `chmod +x` |
| `installer.deb` | Debian / Ubuntu |
| `TAR.GZ` | Dossier portable |

[Suivre les instructions Linux](#linux)

</template>

</DocTabs>

## Windows {#windows}

<DocSteps>

1. Téléchargez l’installateur x86_64 et vérifiez sa somme de contrôle.
2. Exécutez l’installateur avec le compte utilisateur qui utilisera RemakeLive Studio. Installez WebView2 si cela est demandé.
3. Lancez RemakeLive Studio. Ouvrez **Paramètres → Général** pour choisir la langue de l’interface.
4. Pour un ZIP portable, extrayez tout le répertoire. Conservez `web/` et les autres ressources du paquet à côté de l’exécutable ; ne lancez pas seulement un EXE copié ailleurs.

</DocSteps>

## Linux {#linux}

<DocSteps>

1. Téléchargez l’AppImage, le DEB ou l’archive portable appropriée et vérifiez sa somme de contrôle.
2. Pour l’AppImage, autorisez son exécution dans le gestionnaire de fichiers ou lancez `chmod +x` sur le fichier téléchargé, puis ouvrez-le.
3. Pour le DEB, utilisez le gestionnaire de paquets du système afin de résoudre les dépendances d’exécution.
4. Pour le TAR.GZ, extrayez tout le répertoire et lancez son exécutable de bureau en conservant les ressources du paquet.

</DocSteps>

## Vérifier le résultat {#expected-result}

RemakeLive Studio s’ouvre hors ligne. Les données sont stockées séparément de l’installation, normalement dans `%LOCALAPPDATA%/TikTools` sous Windows ou `~/.local/share/TikTools` sous Linux.

## En cas d’échec {#recovery}

Si le paquet échoue avant l’apparition d’une fenêtre, consultez les diagnostics et les erreurs de bibliothèques manquantes avant de modifier les paramètres de compte ou de migration. Sauvegardez le répertoire de données lorsque l’application est arrêtée avant d’essayer une autre version. Réinstaller un exécutable plus ancien n’annule pas les migrations de base de données. Poursuivez avec [votre premier LIVE](first-live.md) ou les [mises à jour](updates.md).

## Détails et limites {#operational-details}

Si aucune fenêtre ne s’ouvre, consultez le journal natif `tiktools.log` : Windows `%LOCALAPPDATA%/TikTools/logs`, Linux `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs`, sauf modification par `TIKTOOLS_HOME` ou `TIKTOOLS_LOG_DIR`. L’initialisation peut échouer avant la création du fichier. Conservez l’erreur du terminal et consultez [conservation et confidentialité](preferences/troubleshooting.md#operational-details) avant partage.
