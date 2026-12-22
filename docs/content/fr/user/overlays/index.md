---
title: "Préparer des incrustations pour OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: fr
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "c0365c559df967699e4220ca7afe9235e9c5db7ba082f7d3f5e2b52a6f97cd57"
translationRevision: "9439bbe8ed25c695ca95442fbb6fb4f1494e21b03937c75031985b4b37dcfe95"
order: 10
---

# Préparer des incrustations pour OBS {#prepare-overlays-for-obs}

## Objectif et prérequis {#goal-and-prerequisites}

Ces instructions concernent les versions de bureau intégrant [#490](https://github.com/RemakeLive/TikTools-app/pull/490). Les versions antérieures peuvent conserver l’éditeur. Pour OBS, installez le plugin facultatif Event Gateway depuis Plugins et activez-le. L’application de bureau ne comporte pas d’éditeur de widgets.

## Concevoir et prévisualiser {#design-and-preview}

Pour une nouvelle source, demandez un identifiant de document publié par un outil compatible. La passerelle distribuée ne crée pas de document. Ajoutez une source navigateur dans OBS et utilisez l’URL suivante en remplaçant `<id>` et en adaptant le port. Sans document, consultez les [prérequis du plugin](https://github.com/RemakeLive/plugins-example-tiktools/tree/main/plugins/event-gateway#document-compatibility).

`http://127.0.0.1:17452/widgets/cloud-overlay/#doc=<id>`

Conservez l’identifiant du document et l’URL d’origine de la source navigateur. Exécutez OBS et la passerelle sur le même ordinateur. Vérifiez le service sur `http://127.0.0.1:17452/health`

L’éditeur du dépôt du plugin est expérimental. La source nécessite le manifeste, le JavaScript compilé et le CSS. Le démarrage de la passerelle ne recrée pas le document.

## Sauvegarder dans le Cloud {#use-the-cloud-library}

Avant toute réinstallation, sauvegardez le document et ses fichiers en privé. Le plugin actuel ne gère pas les révisions Cloud. Un nouvel identifiant modifie l’URL.

## Résultat attendu et état {#expected-result-and-status}

Gardez les anciennes URL contenant des jetons confidentielles. Pour la passerelle actuelle de même origine, conservez l’identifiant et retirez le jeton du fragment. Actualisez la source existante et vérifiez un événement de test dans OBS. Évitez toute donnée d’authentification dans l’URL et les captures.

## Récupération {#recovery}

Avant la migration, préparez tous les manifestes et fichiers JavaScript et CSS hors du répertoire actif. La création du répertoire privé bascule tous les identifiants à la fois. Tout fichier absent renvoie une erreur 404 même s’il reste dans l’ancien paquet.

Si la source reste vide, vérifiez le port et restaurez les fichiers depuis une sauvegarde fiable avec le même identifiant. Sinon, conservez les fichiers et recueillez les diagnostics.

## Détails de fonctionnement {#operational-details}

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)
