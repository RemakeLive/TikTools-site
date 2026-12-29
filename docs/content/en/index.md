---
title: "RemakeLive Studio documentation"
docId: site.home
translationKey: site.home
locale: en
audience: all
featureStatus: available
contentStatus: reviewed
sourceLocale: en
sourceRevision: "1479269e70fcadef366d219dfd6395341aaf7d940c745484ab16c68f8e61d9b6"
translationRevision: "1479269e70fcadef366d219dfd6395341aaf7d940c745484ab16c68f8e61d9b6"
layout: page
order: 0
---

<DocsHome>

<template #intro>

# RemakeLive Studio documentation {#tiktools-documentation}

Set up your first stream, automate chat events or build a plugin.

</template>

<template #actions="{ demoHref }">

<a :href="demoHref" target="_self">Try RemakeLive Studio</a>

</template>

<template #start>

## Get started {#start-here}

1. [**Check the requirements** <span>Find the right setup for your system.</span>](./user/requirements.md)
2. [**Install RemakeLive Studio** <span>Download and open a released binary.</span>](./user/installation.md)
3. [**Connect to a LIVE** <span>See your first events in the live feed.</span>](./user/first-live.md)

</template>

<template #directory>

## Browse guides {#explore-the-guides}

</template>

<template #user>

### [User guides](./user/index.md) {#user-guides}

Connect a channel and turn chat messages into rewards.

- [Use RemakeLive Studio in your browser](./user/web-app.md)
- [Create your first automation](./user/automations/first-rule.md)
- [Set up Browser sources](./user/overlays/index.md)
- [Understand viewer points](./user/points/rules.md)

</template>

<template #developer>

### [Developer guides](./developer/index.md) {#developer-guides}

Run the Rust host, edit Vue panels or test a plugin.

- [Set up your development environment](./developer/setup.md)
- [Explore the architecture and contracts](./developer/architecture.md)
- [Build your first plugin](./developer/plugins/quickstart.md)

</template>

<template #resources>

## Resources {#resources}

- [**UI component reference** <span>17 families with interactive examples, states and source.</span>](./developer/components/index.md)
- [**Troubleshooting** <span>Find diagnostics and recover from common issues.</span>](./user/preferences/troubleshooting.md)
- [**Release notes** <span>See what changed before you update.</span>](./releases/index.md)

</template>

<template #footer>

Try fictional events in the browser without an account or installation.

[Source on GitHub](https://github.com/RemakeLive/remakelive-studio)

</template>

</DocsHome>
