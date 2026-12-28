---
title: "Diagnostiquer une opération échouée"
docId: "user.preferences.troubleshooting"
translationKey: "user.preferences.troubleshooting"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "219f29f73093c6fc891e78e2d0ba6397b9e870f54249cca12a6172492239c359"
translationRevision: "02894be71abae8afc4a99ac9a80c97d66d9490813391460088f3cad76894a324"
order: 30
---

# Diagnostiquer une opération échouée {#diagnose-a-failed-operation}

## Essayer ici {#goal-and-prerequisites}

**Diagnostics**

<TourFrame id="diagnostics" locale="fr" title="Démo : diagnostics" />

[sauvegarde](backups.md)

## Examiner les éléments les plus proches {#inspect-the-nearest-evidence}

<DocSteps>

1. **Voir les journaux**
2. Filtrez par source, niveau ou texte.
3. Sélectionnez l’entrée concernée et conservez son heure, son code, les identifiants de requête/entité et une courte description. Développez les détails lorsqu’ils sont disponibles.
4. Copiez les diagnostics filtrés ou exportez le rapport texte. Si le presse-papiers ou l’exportation échoue, utilisez le texte de repli affiché. Examinez-le avant partage ; retirez les jetons privés, cookies, liens d’invitation et contenus personnels.
5. Incluez une courte reproduction : page, créateur/profil/plugin sélectionné, action effectuée, résultat attendu et résultat réel. Précisez si cela s’est produit avant ou après une mise à jour.

</DocSteps>

## Isoler les échecs courants {#isolate-common-failures}

| Où | Action |
| --- | --- |
| **Activité en direct** | **Tous** → **Reprendre le défilement automatique** → [connexion](../live/connections.md) |
| **Automatisations** | Profil actif → **Événements** → **Actions** → **Exécutions récentes** |
| **Plugins** | [Installer et gérer les plugins](../plugins/index.md) |
| **Mises à jour de l’application** | [conseils de mise à jour manuelle](../updates.md) |

## Vérifier le résultat {#expected-result-and-status}

Windows · WebView2 / Linux · WebKitGTK → [prérequis](../requirements.md)

## En cas d’échec {#recovery}

Réessayez après correction de la cause précise. Pour les conflits de révision, rechargez et examinez l’état actuellement enregistré. Pour une commande distante non confirmée, consultez son journal/état avant d’en envoyer une autre : un délai d’attente dépassé peut suivre un effet réussi. Si le démarrage échoue, signalez le paquet, la version et le journal de démarrage plutôt que de supprimer le répertoire de données.

## Fichiers journaux {#operational-details}

Sans fenêtre, cherchez le journal natif `tiktools.log` dans `%LOCALAPPDATA%/TikTools/logs` sous Windows ou `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs` sous Linux. `TIKTOOLS_HOME` change la racine et `TIKTOOLS_LOG_DIR` remplace le répertoire des journaux. Si leur initialisation échoue, aucun fichier n’est garanti ; conservez l’erreur du terminal/démarrage disponible. La rédaction UI n’est pas garantie pour les journaux natifs : relisez avant partage.

<details>
<summary>Conservation et exportation</summary>

Diagnostics est un journal UI en mémoire, limité à 2 000 entrées ou 2 MiB. Les répétitions en cinq secondes sont regroupées. La vue montre d’abord 100 entrées ; l’export contient toutes les entrées filtrées, mais **Effacer** supprime le journal entier. Exportez avant de fermer, redémarrer, effacer, changer de compte Cloud connu ou vous déconnecter : ces changements vident cet historique.

</details>

## Opérations en ligne de commande {#command-line-operations}

<details>
<summary>Afficher les commandes et options</summary>

[référence complète des commandes](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-system.fr.md-->

</details>
