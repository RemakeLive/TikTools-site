---
title: "Documentação do TikTools"
docId: site.home
translationKey: site.home
locale: "pt"
audience: all
featureStatus: available
contentStatus: reviewed
sourceLocale: "en"
sourceRevision: "dbb07d0e3d406382bc79d34ec6625f8a29a7b8e89a7b5bdadf22532a5a2c74b9"
translationRevision: "8b9b946cb2ab264fa6a560ee8138102288d2874bacb514b6dd481f8cc41e480d"
layout: page
order: 0
---

<DocsHome>

<template #intro>

# Documentação do TikTools {#tiktools-documentation}

Configure sua primeira transmissão, automatize eventos do chat ou crie um plugin.

</template>

<template #actions="{ demoHref }">

<a :href="demoHref" target="_self">Experimente o TikTools</a>

</template>

<template #start>

## Primeiros passos {#start-here}

1. [**Confira os requisitos** <span>Encontre a configuração adequada para seu sistema.</span>](./user/requirements.md)
2. [**Instale o TikTools** <span>Baixe e abra um binário publicado.</span>](./user/installation.md)
3. [**Conecte-se a uma LIVE** <span>Veja seus primeiros eventos no feed ao vivo.</span>](./user/first-live.md)

</template>

<template #directory>

## Explore os guias {#explore-the-guides}

</template>

<template #user>

### [Guias do usuário](./user/index.md) {#user-guides}

Configure sua transmissão, responda ao público e facilite as tarefas do dia a dia. Comece aqui se você usa o aplicativo.

- [Use o TikTools no navegador](./user/web-app.md)
- [Crie sua primeira automação](./user/automations/first-rule.md)
- [Configure OBS e overlays](./user/overlays/index.md)
- [Entenda os pontos dos espectadores](./user/points/rules.md)

</template>

<template #developer>

### [Guias de desenvolvimento](./developer/index.md) {#developer-guides}

Trabalhe com o host Rust, o frontend Vue e a API de controle tipada. Comece aqui se você desenvolve ou amplia o aplicativo.

- [Configure seu ambiente de desenvolvimento](./developer/setup.md)
- [Explore a arquitetura e os contratos](./developer/architecture.md)
- [Crie seu primeiro plugin](./developer/plugins/quickstart.md)

</template>

<template #resources>

## Recursos {#resources}

- [**Referência de componentes de interface** <span>17 famílias com exemplos e código-fonte.</span>](./developer/components/index.md)
- [**Solução de problemas** <span>Encontre diagnósticos e resolva problemas comuns.</span>](./user/preferences/troubleshooting.md)
- [**Notas de versão** <span>Veja o que mudou antes de atualizar.</span>](./releases/index.md)

</template>

<template #footer>

A demonstração usa dados fictícios. Cada guia identifica os recursos experimentais e seus pré-requisitos.

[Código-fonte no GitHub](https://github.com/RemakeLive/TikTools-app)

</template>

</DocsHome>
