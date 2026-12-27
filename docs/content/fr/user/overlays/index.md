---
title: "Préparer des incrustations pour OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: fr
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "c5e8b5c154b562c317ddaf1c2572e7d885ce5d38cdfe584209d8f4eaa3ef2477"
translationRevision: "854174d914800c9b0f0a151f5d4e7d32196443e0ee2967d7e8018e008c3c16c0"
order: 10
---

# Préparer des incrustations pour OBS {#prepare-overlays-for-obs}

## Tester les alertes dans la démo {#demo-alerts}

Quand la démo est visible, le curseur peut se connecter, installer le module local et lire une alerte. Le guide attend quand vous intervenez et reprend après quelques secondes. Utilisez Pause pour l’arrêter. Si les animations sont réduites, sélectionnez ▶ pour commencer.

Saisissez un nom fictif et cliquez sur Connecter. Ouvrez Tester les alertes pour créer votre première alerte. Vérifiez et installez **Stage Alerts**. Dans son onglet, choisissez un événement, réglez le message et la durée puis cliquez sur Lire. Activez **Écouter** pour recevoir des événements fictifs. Chaque projet a son identifiant et démarre sans écoute. L’éditeur et l’alerte flottante utilisent le même modèle 3D.

**Copier le composant** copie le calque Vue sélectionné. Enregistrez avec Ctrl/Cmd+S avant de recharger. L’URL locale fonctionne entre onglets du même profil tant que la démo autonome reste ouverte. Dans **Automatisations**, collez un composant Vue fiable dans **Modèle rapide** et exécutez-le une fois.

## Transférer une alerte sur ordinateur {#stage-transfer}

Les projets Stage Engine et les réglages du plugin utilisent des formats JSON différents. Recréez la règle avec le même identifiant sur ordinateur.

Sur ordinateur, recherchez `RemakeLive/plugins-example-tiktools` dans **Plugins → Explorer** et sélectionnez `tiktools.stage-alerts`. Vous pouvez aussi installer le fichier téléchargé.

Téléchargez [Stage Alerts 0.4.0](https://github.com/RemakeLive/plugins-example-tiktools/releases/tag/stage-alerts-v0.4.0) pour TikTools 4.8.0-alpha.4. Ce plugin facultatif est distribué sans signature. Vérifiez l’éditeur et la somme SHA-256 avant d’examiner le fichier `.plugin` dans **Plugins**. Activez le plugin et ouvrez **Stage Alerts**. Indiquez l’identifiant et cliquez sur **Save document**.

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
