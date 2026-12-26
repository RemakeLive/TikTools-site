---
title: "TikTools Overlay SDK"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: fr
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "4ada30da1240e2d7ed1095316defa95411595dbc9d7a781016a8e777bc99dab1"
translationRevision: "cce110de09a01f3a61efbfb3da28a6b079447692b0a4676a67b2f83de4b2d988"
order: 170
---

# TikTools Overlay SDK {#overlay-sdk}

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

## WebView {#webview}

Une WebView de confiance peut émettre un CustomEvent `tiktools:overlay` avec une enveloppe `live.event` dans `detail`. Transmettez les champs à afficher à Stage Engine et annulez l’abonnement à la fermeture.

```ts
import { connectOverlay, webViewSource } from '@tiktools/overlay-sdk'

const stop = connectOverlay(webViewSource(window), (signal) => {
  player.signal(signal.name, signal.data, signal.id)
})
window.addEventListener('pagehide', stop, { once: true })
```

## Commandes et rappels typés {#typed-commands}

Partagez un contrat entre l’interface et l’hôte. TypeScript déduit les arguments, les résultats et les fonctions de rappel. Le paquet inclut les déclarations et leurs liens vers les sources. Le décodeur renvoie undefined pour refuser une valeur.

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/plugin-sdk-v4.1.0/tiktools-plugin-sdk-4.1.0.tgz
```

```ts
import { command, definePluginApi } from '@tiktools/plugin-sdk/web'

const text = (x: unknown) => typeof x === 'string' && x.length < 80 ? x : undefined
const api = definePluginApi({
  commands: { greet: command(text, text) },
  events: { changed: text },
})
const { port1, port2 } = new MessageChannel()
const host = api.serve(port1, { greet: name => 'Hello ' + name })
const client = api.connect(port2)
const off = client.on('changed', value => console.log(value))
host.emit('changed', 'Luna')
await client.call('greet', 'Luna')
off()
client.dispose()
host.dispose()
```

Utilisez un canal privé par instance. Vérifiez le paquet et le cadre avant d’accepter le port. Enregistrez uniquement les commandes prises en charge. La cible web n’hérite pas des autorisations du bureau.

## Cloud {#use-the-cloud-library}

Le proxy local est en lecture seule. Le SDK filtre l’historique et les identifiants en double. Un futur fournisseur Cloud pourra implémenter `OverlaySource` avec ses propres autorisations. Cette version ne diffuse pas via Cloud.

[Overlay SDK 0.2.0](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)
