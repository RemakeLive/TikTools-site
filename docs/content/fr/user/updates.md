---
title: "Téléchargements et mises à jour"
docId: "user.start.updates"
translationKey: "user.start.updates"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "653e2e0872da0cff5057702f211c236ab5fb238f7b358b0c0fbd57ecbe2db8ac"
translationRevision: "0e338152b3e040815b602a58163cca16f1f5eaebac0801897147db9b2a7c5a0a"
order: 40
---

# Téléchargements et mises à jour {#downloads-and-updates}

## Avant de commencer {#goal-and-prerequisites}

**Paramètres** → **Général** → **Mises à jour de l’application**

[Sauvegarder et restaurer le travail local](preferences/backups.md)

## Choisir un canal {#select-a-channel}

La [liste des versions](https://github.com/RemakeLive/remakelive-studio/releases) distingue les versions stables des préversions. Une version candidate telle que `-rc` est destinée aux vérifications. Le système de mise à jour distingue les flux stable et bêta ; il authentifie les métadonnées signées avant de proposer une version. Un fichier JSON non signé ou un installateur modifié ne constitue pas une mise à jour acceptée.

**Vous utilisez TikTools ?** L’ancien outil de mise à jour consulte le canal TikTools. Dès qu’un fichier `RemakeLive-Studio-…` apparaît dans la liste des versions, sauvegardez votre profil et installez cette version manuellement une première fois. Vérifiez la version et le profil après le redémarrage.

## Rechercher et installer {#check-and-install}

<DocSteps>

1. **Rechercher des mises à jour**
2. Lisez les notes de version et choisissez le paquet de votre plateforme.
3. Pour une mise à jour manuelle, fermez RemakeLive Studio, remplacez ou installez le paquet complet vérifié, puis rouvrez-le. Conservez le répertoire de données séparément des fichiers de l’application.

</DocSteps>

## Vérifier le résultat {#expected-result}

Après redémarrage, l’application indique la version choisie et peut lire le profil local attendu. Les paquets portables ZIP/TAR nécessitent un remplacement manuel. Les dispositions inconnues ou extraites peuvent aussi imposer une procédure manuelle, même lorsqu’un installateur AppImage existe.

## Récupération et limites {#recovery-and-limitations}

Une vérification de signature échouée signifie que la mise à jour a échoué ; téléchargez une nouvelle copie officielle et vérifiez les sommes de contrôle de la version. Ne contournez pas la vérification. Le remplacement automatique AppImage et le transfert NSIS ont des conditions de compilation distinctes et sont expérimentaux. Il n’existe aucun retour arrière automatique général. Revenir à un ancien binaire n’annule pas la migration d’un schéma SQLite.

Signalez la version installée, le format du paquet et l’erreur de mise à jour issue de Diagnostics. Ne joignez pas de clés de signature, jetons d’invitation ou données de compte. Le [guide d’installation](installation.md) décrit les dispositions de paquet prises en charge.

## Détails et limites {#operational-details}

<details>
<summary>Mode de fonctionnement</summary>

Lancez la vérification disponible. Les compilations sans clé publique ou capacité de flux configurée indiquent que la vérification est indisponible.

Lorsque la compilation propose un téléchargement ou un transfert manuel, suivez ce parcours. Le processus active les vérifications authentifiées seulement si la variable de clé publique est configurée ; l’installation automatique a des conditions supplémentaires.

La capacité updater est fixée à la compilation. Les vérifications exigent feed et clé publique. AppImage automatique exige aussi la condition commune d’installation et une installation reconnue ; NSIS exige cette même condition ET sa condition spécifique. Les variables après installation n’activent pas ces options compilées. Portable/extrait/inconnu utilise le remplacement manuel. Vérifiez version, redémarrage et profil après installation ; téléchargement, checksum ou lancement ne prouvent pas son achèvement.

</details>
