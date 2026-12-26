---
title: "TikTools Overlay SDK"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: fr
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6fa9e11825f0f8a1c57dddbad9191da5f5859a11ef40904cadf11369d17458f8"
translationRevision: "aa70fe2284eca675a49fc3487649f39f3169ee16c4ad54ec63b7c7c88bfd7c56"
order: 170
---

# TikTools Overlay SDK {#overlay-sdk}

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

## WebView {#webview}

Une WebView de confiance peut émettre un CustomEvent `tiktools:overlay` avec une enveloppe `live.event` dans `detail`. Transmettez les champs à afficher à Stage Engine et annulez l’abonnement à la fermeture.

```ts
import { connectOverlay, webViewSource } from '@tiktools/overlay-sdk'

const stop = connectOverlay(webViewSource(window), (signal) => {
  player.signal(signal.name, signal.data, signal.id)
})
window.addEventListener('pagehide', stop, { once: true })
```

## Cloud {#use-the-cloud-library}

Le proxy local est en lecture seule. Le SDK filtre l’historique et les identifiants en double. Un futur fournisseur Cloud pourra implémenter `OverlaySource` avec ses propres autorisations. Cette version ne diffuse pas via Cloud.

[Overlay SDK 0.1.2](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.1.2/overlay-sdk)
