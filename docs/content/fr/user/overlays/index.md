---
title: "Préparer des incrustations pour OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: fr
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f16e93b3c5b9600b00cb19bdeb7e3ac3efceb78359c71ea06d3b521a43fe0ab5"
translationRevision: "aa23130dcfea421415c0f80d742d57f101718371bffc2bb7bb13c3a19854ef36"
order: 10
---

# Préparer des incrustations pour OBS {#prepare-overlays-for-obs}

## Tester les alertes dans la démo {#demo-alerts}

Dans **Plugins → Explorer**, cherchez **Overlay Preview**, vérifiez les autorisations et installez le plugin simulé. L’éditeur s’ouvre avec les alertes de cadeaux et de nouveaux abonnés activées. Modifiez le message et enregistrez-le pour déclencher un test. Vous pouvez aussi fermer l’éditeur et lancer la lecture des événements fictifs. L’installation disparaît au rechargement de la démo et ne se connecte pas à OBS.

## OBS {#goal-and-prerequisites}

Avec Bun et Node.js 22 ou plus récent, exécutez ces commandes dans un dossier de projet. Gardez le terminal ouvert. Un cadeau simulé apparaît toutes les quatre secondes.

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.1.2/tiktools-overlay-sdk-0.1.2.tgz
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

[Overlay SDK 0.1.2](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.1.2/overlay-sdk)
