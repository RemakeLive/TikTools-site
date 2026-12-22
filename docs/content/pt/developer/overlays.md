---
title: "SDK de widgets, gateway e limites de overlays"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: "pt"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "67c8c1532f4009f8735fad9308dae59f1af33348a7c5a95f2b795e8276424874"
translationRevision: "6dbcbcd8b26f8300de9c19cb3d2eb5884b6cdc60e8c69c8ba37a47ae2b07f8a9"
order: 170
---

# SDK de widgets, gateway e limites de overlays {#widget-sdk-gateway-and-overlay-boundaries}

## Objetivo e pré-requisitos {#goal-and-prerequisites}

Para usar o OBS, instale o plugin opcional Event Gateway em Plugins e ative-o. O aplicativo não inclui um editor de widgets.

## Adicione um modelo {#add-a-template}

O editor do repositório do plugin é experimental. A fonte precisa do manifesto, do JavaScript compilado e do CSS. Iniciar o gateway não recupera documentos perdidos.

Compile e teste os widgets no repositório do plugin. Os comportamentos ficam em `src/widgets/runtime/behavior/factory.ts`

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)

```sh
bun install --frozen-lockfile
bun run widgets
bun run test
```

## Protocolo do gateway {#gateway-protocol}

`src/widgets/shared/gateway-client.ts` é responsável por autenticação, assinaturas, heartbeat, reconexão e relato de lacunas. Widgets consomem envelopes canônicos de domínio, não o TikTok diretamente. O endpoint de widgets é `/ws/widgets`; ele difere da superfície completa de cliente externo do gateway. Analise envelopes pelo analisador compartilhado e preserve limites de credenciais em vez de passar um token completo do gateway pela WebView principal.

## Resultado esperado e status {#expected-result-and-status}

Atualize a fonte existente e confira um evento de teste no OBS. Não inclua credenciais na URL nem nas capturas.

## Recuperação {#recovery}

Se a saída estiver vazia, confira a porta e restaure os arquivos de uma cópia confiável com o mesmo ID. Sem uma cópia, preserve os arquivos e colete diagnósticos.

## Detalhes de operação {#operational-details}

Execute o teste do gateway real no repositório de plugins com Rust e Chromium instalados. Verifique a URL no OBS com eventos ao vivo separadamente.

```sh
bun x --no-install playwright test --config src/widgets/playwright.gateway.config.ts
```
