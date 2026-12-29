---
title: "Prérequis"
docId: "user.start.requirements"
translationKey: "user.start.requirements"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "792b14c9cabe3349c330b498e48bcdcdfd778c8652a6dfa4c541729d5ba93ab1"
translationRevision: "1448d845d2b7b180c0e7f8b497adb853823fab121b23ff50359decf1c58b4f66"
order: 10
---

# Prérequis {#requirements}

## Avant de commencer {#goal}

Utilisez une session graphique Windows ou Linux sur x86_64.

## Ce dont vous avez besoin {#what-you-need}

| Plateforme | Environnement |
| --- | --- |
| Windows | Microsoft WebView2 |
| Linux | GTK · WebKitGTK |
| TikTok LIVE | Internet · salon en direct |

- Un espace de stockage hors du répertoire d’installation pour les données SQLite, plugins et journaux. L’application détermine un répertoire de données par utilisateur ; déplacer l’exécutable ne déplace pas ces données.

<details>
<summary>Autres options</summary>

Un compte Cloud est nécessaire pour les opérations de catalogue ou de collaboration liées au compte, pas pour tous les éditeurs locaux. Pour afficher un overlay web, utilisez un logiciel de diffusion avec une source navigateur ou lien. Les intégrations audio/TTS peuvent nécessiter un plugin installé séparément et son propre fournisseur ou service.

</details>

## Vérifier l’environnement {#check-the-environment}

<DocSteps>

1. Sous Windows, installez WebView2 si l’installateur signale son absence. Sous Linux, installez les bibliothèques d’exécution manquantes avec le gestionnaire de paquets de votre distribution.
2. Poursuivez avec l’[installation](installation.md), puis [votre premier LIVE](first-live.md).

</DocSteps>

## Vérifier le résultat {#expected-result}

L’application s’ouvre et sa navigation principale fonctionne hors ligne.

## En cas d’échec {#recovery}

En cas de fenêtre vide ou de fermeture précoce, recueillez les diagnostics de démarrage et la version exacte du paquet. AppImage et DEB sont deux formats d’installation différents ; aucun n’est un exécutable Android. Consultez le [périmètre Termux et sans interface graphique](termux.md) pour cet environnement. La compilation depuis les sources comporte des prérequis supplémentaires dans le guide de développement.

## Détails et limites {#operational-details}

Si aucune fenêtre ne s’ouvre, consultez le journal natif `tiktools.log` : Windows `%LOCALAPPDATA%/TikTools/logs`, Linux `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs`, sauf modification par `TIKTOOLS_HOME` ou `TIKTOOLS_LOG_DIR`. L’initialisation peut échouer avant la création du fichier. Conservez l’erreur du terminal et consultez [conservation et confidentialité](preferences/troubleshooting.md#operational-details) avant partage.
