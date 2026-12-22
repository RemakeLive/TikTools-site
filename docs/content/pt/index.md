---
title: "Documentação do TikTools"
docId: site.home
translationKey: site.home
locale: "pt"
audience: all
featureStatus: available
contentStatus: reviewed
sourceLocale: "en"
sourceRevision: "5bf3104c83afb7e1060ebcc22eb6582c8a3f4730aba68e99c6ad48690db76bb8"
translationRevision: "6d732184c8c257b096095e91f89f54e39b9b48e3716fa792b97d45548d019caa"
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
