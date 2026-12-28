---
title: "Documentation TikTools"
docId: site.home
translationKey: site.home
locale: fr
audience: all
featureStatus: available
contentStatus: reviewed
sourceLocale: en
sourceRevision: "dbb07d0e3d406382bc79d34ec6625f8a29a7b8e89a7b5bdadf22532a5a2c74b9"
translationRevision: "4c18f00d42b4db13abfe1977050345405ebe6ecdf5134c6bea70e04228175c01"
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

Connectez votre diffusion, récompensez vos spectateurs et automatisez les moments qui comptent. Suivez chaque parcours du premier clic jusqu’à un résultat que vous pouvez vérifier.

- [Utiliser TikTools dans votre navigateur](./user/web-app.md)
- [Créer votre première automatisation](./user/automations/first-rule.md)
- [Configurer OBS et les incrustations](./user/overlays/index.md)
- [Comprendre les points des spectateurs](./user/points/rules.md)

</template>

<template #developer>

### [Guides de développement](./developer/index.md) {#developer-guides}

Travaillez avec l’hôte Rust, l’interface Vue et l’API de contrôle typée. Commencez ici si vous développez ou étendez l’application.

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

La démo dans le navigateur utilise la véritable interface TikTools avec des données fictives. Aucune installation ni aucun compte ne sont nécessaires pour l’essayer. Les guides couvrent les prérequis de votre installation réelle.

[Code source sur GitHub](https://github.com/RemakeLive/TikTools-app)

</template>

</DocsHome>
