---
title: "Préparer des incrustations pour OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: fr
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f331ca5fd66d3d61117dce139ba5ceb302e6cd11606fe3edf50fa92e9e579e61"
translationRevision: "fa6229617b0f754b0dda337f806164c42941235eb2642e5039767412243672a0"
order: 10
---

# Préparer des incrustations pour OBS {#prepare-overlays-for-obs}

## Tester les alertes dans la démo {#demo-alerts}

La démo vérifie et charge **Stage Alerts** automatiquement. Ouvrez **Modèle rapide**, modifiez le composant Vue et cliquez sur **Tester une fois**. L’aperçu isolé reçoit le message dans `text`, le libellé traduit dans `kind` et l’identifiant de l’événement dans `event`. Utilisez uniquement des scripts fiables. Le brouillon reste disponible jusqu’au prochain rechargement.

Cliquez sur **Télécharger le projet**, puis ouvrez `stage-alert.json` dans le menu des projets de l’**Éditeur complet**. Pour régler la lecture, les images ou le son, ouvrez **Stage Alerts** dans la barre latérale. Utilisez **Play preview** pour tester et **Save document** pour appliquer les réglages aux événements fictifs. Activez le son sur la page d’accueil.

## Transférer une alerte sur ordinateur {#stage-transfer}

Avant de recharger la démo, choisissez **Move this document → Export JSON**. Le fichier contient vos images. Conservez l’identifiant du document.

Sur ordinateur, recherchez `RemakeLive/plugins-example-tiktools` dans **Plugins → Explorer** et sélectionnez `tiktools.stage-alerts`. Vous pouvez aussi installer le fichier téléchargé.

Téléchargez [Stage Alerts 0.4.0](https://github.com/RemakeLive/plugins-example-tiktools/releases/tag/stage-alerts-v0.4.0) pour TikTools 4.8.0-alpha.4. Ce plugin facultatif est distribué sans signature. Vérifiez l’éditeur et la somme SHA-256 avant d’examiner le fichier `.plugin` dans **Plugins**. Activez le plugin et ouvrez **Stage Alerts**. Saisissez le même identifiant, choisissez **Move this document → Open JSON**, vérifiez le brouillon et sélectionnez **Save document**.

Dans **Automatisations**, utilisez un modèle du plugin pour créer une règle de cadeau, de nouvel abonné, de chat ou de victoire au classement. Gardez le même identifiant et activez l’événement et l’action. Laissez la fenêtre du plugin ouverte pour afficher les alertes.

## OBS {#goal-and-prerequisites}

Avec Bun et Node.js 22 ou plus récent, exécutez ces commandes dans un dossier de projet. Gardez le terminal ouvert. Un cadeau simulé apparaît toutes les quatre secondes.

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

Dans OBS, ajoutez comme source navigateur l’URL privée du SDK local de superposition sur le même ordinateur. Gardez-la secrète.

## LIVE {#design-and-preview}

Pour recevoir les événements LIVE, arrêtez la simulation avec Ctrl+C. Ouvrez TikTools avec un compte connecté et lancez cette commande avec la CLI dans le PATH.

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

Si la source est vide, vérifiez le terminal et essayez la simulation. Chaque redémarrage génère une nouvelle URL privée. Remplacez-la dans OBS. Sauvegardez vos modèles séparément.

## Cloud {#use-the-cloud-library}

Le proxy local est en lecture seule. Le SDK filtre l’historique et les identifiants en double. Un futur fournisseur Cloud pourra implémenter `OverlaySource` avec ses propres autorisations. Cette version ne diffuse pas via Cloud.

[Overlay SDK 0.2.0](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)
