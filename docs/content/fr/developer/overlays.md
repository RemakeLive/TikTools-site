---
title: "RemakeLive Studio Overlay SDK"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: fr
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "5bccf080ae076461cda29dff5eaede0dc69a74489c41c25ae3d32526bb08e7d0"
translationRevision: "5af357612ace4d1edfb3f8133b7a73dd11fa37232f4e3ac117d0ef5b6ee05ec0"
order: 170
---

# RemakeLive Studio Overlay SDK {#overlay-sdk}

## Source navigateur {#goal-and-prerequisites}

Avec Bun et Node.js 22 ou plus récent, exécutez ces commandes dans un dossier de projet. Gardez le terminal ouvert. Un cadeau simulé apparaît toutes les quatre secondes.

```sh
bun add https://github.com/RemakeLive/remakelive-studio-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

Dans votre logiciel de diffusion, ajoutez comme source navigateur l’URL privée du SDK local de superposition sur le même ordinateur. Gardez-la secrète.

[Configurer une source navigateur](../user/overlays/index.md)

<GuideWalkthrough ids="webStageAlerts" />

## LIVE {#design-and-preview}

Pour recevoir les événements LIVE, arrêtez la simulation avec <kbd>Ctrl</kbd> + <kbd>C</kbd>. Ouvrez RemakeLive Studio avec un compte connecté et lancez cette commande avec la CLI dans le PATH.

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

Si la source est vide, vérifiez le terminal et essayez la simulation. Chaque redémarrage génère une nouvelle URL privée. Remplacez-la dans chaque source. Sauvegardez vos modèles séparément.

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
bun add https://github.com/RemakeLive/remakelive-studio-plugin-sdk/releases/download/plugin-sdk-v4.1.0/tiktools-plugin-sdk-4.1.0.tgz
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

[Overlay SDK 0.2.0](https://github.com/RemakeLive/remakelive-studio-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)
