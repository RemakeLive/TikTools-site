---
title: "Préparer des incrustations pour OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: fr
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f5761b4efc7a25cf09a376e18e68b273c05e0f50daf8e15c2ea4ae982682fe61"
translationRevision: "05ac5d42d74108e47d994332285e746d508624ab6bdfc301b5130f797fbed6fe"
order: 10
---

# Préparer des incrustations pour OBS {#prepare-overlays-for-obs}

## Objectif et prérequis {#goal-and-prerequisites}

Pour OBS, installez le plugin facultatif Event Gateway depuis Plugins et activez-le. L’application de bureau ne comporte pas d’éditeur de widgets.

## Concevoir et prévisualiser {#design-and-preview}

Conservez l’identifiant du document et l’URL d’origine de la source navigateur. Exécutez OBS et la passerelle sur le même ordinateur. Vérifiez le service sur `http://127.0.0.1:17452/health`

L’éditeur du dépôt du plugin est expérimental. La source nécessite le manifeste, le JavaScript compilé et le CSS. Le démarrage de la passerelle ne recrée pas le document.

## Sauvegarder dans le Cloud {#use-the-cloud-library}

Avant toute réinstallation, sauvegardez le document et ses fichiers en privé. Le plugin actuel ne gère pas les révisions Cloud. Un nouvel identifiant modifie l’URL.

## Résultat attendu et état {#expected-result-and-status}

Actualisez la source existante et vérifiez un événement de test dans OBS. Évitez toute donnée d’authentification dans l’URL et les captures.

## Récupération {#recovery}

Si la source reste vide, vérifiez le port et restaurez les fichiers depuis une sauvegarde fiable avec le même identifiant. Sinon, conservez les fichiers et recueillez les diagnostics.

## Détails de fonctionnement {#operational-details}

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)

`/widgets/cloud-overlay/#doc=<id>`
