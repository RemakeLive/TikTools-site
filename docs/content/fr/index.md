---
title: "Documentation RemakeLive Studio"
docId: site.home
translationKey: site.home
locale: fr
audience: all
featureStatus: available
contentStatus: reviewed
sourceLocale: en
sourceRevision: "5a352cffa744a7933e3928040ed3951d996ffed1758846a9752643398b423c1e"
translationRevision: "d5f3c2b8732038231805c1364f9ed3a7eca04873db38c9ca12975c5371a255d4"
layout: page
order: 0
---

<DocsHome>

<template #intro>

# Documentation {#tiktools-documentation}

Configurez votre premier direct, automatisez les événements du chat ou créez un plugin.

</template>

<template #actions="{ demoHref }">

<a :href="demoHref" target="_self">Essayer la démo interactive</a>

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
- [Configurer les incrustations](./user/overlays/index.md)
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
