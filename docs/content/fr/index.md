---
title: "Documentation TikTools"
docId: site.home
translationKey: site.home
locale: fr
audience: all
featureStatus: available
contentStatus: reviewed
sourceLocale: en
sourceRevision: "05fd4bc3270ff7a22426a05afb68889328e6e07e84447f0fe182ad2cc0a4bfcd"
translationRevision: "02c2a8d37bc38fd7ea33d40fcc5d2b8dc44f7922e15ef2aad556e27b55af1028"
layout: page
order: 0
---

<DocsHome>

<template #intro>

# Documentation TikTools {#tiktools-documentation}

Configurez votre premier direct, automatisez les événements du chat ou créez un plugin.

</template>

<template #actions="{ demoHref }">

<a :href="demoHref" target="_self">Essayer TikTools</a>

</template>

<template #start>

## Premiers pas {#start-here}

1. [**Vérifier les prérequis** <span>Trouvez la configuration adaptée à votre système.</span>](./user/requirements.md)
2. [**Installer TikTools** <span>Téléchargez et ouvrez un binaire publié.</span>](./user/installation.md)
3. [**Se connecter à un LIVE** <span>Consultez vos premiers événements dans le flux en direct.</span>](./user/first-live.md)

</template>

<template #directory>

## Parcourir les guides {#explore-the-guides}

</template>

<template #user>

### [Guides d’utilisation](./user/index.md) {#user-guides}

Connectez une chaîne et récompensez les participants au chat.

- [Utiliser TikTools dans votre navigateur](./user/web-app.md)
- [Créer votre première automatisation](./user/automations/first-rule.md)
- [Configurer OBS et les incrustations](./user/overlays/index.md)
- [Comprendre les points des spectateurs](./user/points/rules.md)

</template>

<template #developer>

### [Guides de développement](./developer/index.md) {#developer-guides}

Démarrez l’hôte Rust, modifiez un panneau Vue ou testez un plugin.

- [Préparer votre environnement de développement](./developer/setup.md)
- [Explorer l’architecture et les contrats](./developer/architecture.md)
- [Créer votre premier plugin](./developer/plugins/quickstart.md)

</template>

<template #resources>

## Ressources {#resources}

- [**Référence des composants d’interface** <span>17 familles avec exemples interactifs, états et code source.</span>](./developer/components/index.md)
- [**Dépannage** <span>Consultez les diagnostics et résolvez les problèmes courants.</span>](./user/preferences/troubleshooting.md)
- [**Notes de version** <span>Consultez les changements avant la mise à jour.</span>](./releases/index.md)

</template>

<template #footer>

Testez des événements fictifs dans le navigateur, sans compte ni installation.

[Code source sur GitHub](https://github.com/RemakeLive/TikTools-app)

</template>

</DocsHome>
