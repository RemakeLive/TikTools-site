---
title: "Documentation RemakeLive Studio"
docId: site.home
translationKey: site.home
locale: fr
audience: all
featureStatus: available
contentStatus: reviewed
sourceLocale: en
sourceRevision: "84b776bc5d8fd7fcf73216af3b6774a4093c3db5db62c84925ac07aff14c2a5d"
translationRevision: "ea1e3b8b68a7f3f911c81bf63b658167ea1b98bcb340aa17e12395d66295aa0b"
layout: page
order: 0
---

<DocsHome>

<template #intro>

# Documentation RemakeLive Studio {#tiktools-documentation}

Configurez votre premier direct, automatisez les événements du chat ou créez un plugin.

</template>

<template #actions="{ demoHref }">

<a :href="demoHref" target="_self">Essayer RemakeLive Studio</a>

</template>

<template #start>

## Premiers pas {#start-here}

1. [**Vérifier les prérequis** <span>Trouvez la configuration adaptée à votre système.</span>](./user/requirements.md)
2. [**Installer RemakeLive Studio** <span>Téléchargez et ouvrez un binaire publié.</span>](./user/installation.md)
3. [**Se connecter à un LIVE** <span>Consultez vos premiers événements dans le flux en direct.</span>](./user/first-live.md)

</template>

<template #directory>

## Parcourir les guides {#explore-the-guides}

</template>

<template #user>

### [Guides d’utilisation](./user/index.md) {#user-guides}

Connectez une chaîne et récompensez les participants au chat.

- [Utiliser RemakeLive Studio dans votre navigateur](./user/web-app.md)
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

[Code source sur GitHub](https://github.com/RemakeLive/remakelive-studio)

</template>

</DocsHome>
