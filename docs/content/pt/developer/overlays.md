---
title: "TikTools Overlay SDK"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: "pt"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6fa9e11825f0f8a1c57dddbad9191da5f5859a11ef40904cadf11369d17458f8"
translationRevision: "910708314c06d4408ac84975e70b2197d55c1fdac5bd0f7ba94ea58507cac1fb"
order: 170
---

# TikTools Overlay SDK {#overlay-sdk}

## OBS {#goal-and-prerequisites}

Com Bun e Node.js 22 ou superior, execute estes comandos em uma pasta de projeto. Deixe o terminal aberto. Um presente simulado aparece a cada quatro segundos.

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.1.2/tiktools-overlay-sdk-0.1.2.tgz
bun x --no-install tiktools-overlay --demo
```

Use a URL privada do SDK de overlays local como fonte de navegador do OBS no mesmo computador. Não a compartilhe.

## LIVE {#design-and-preview}

Para receber eventos LIVE, pare a simulação com Ctrl+C. Abra o TikTools com uma conta conectada e execute este comando com a CLI no PATH.

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

Se a fonte ficar em branco, verifique o terminal e teste a simulação. Cada reinicialização gera uma nova URL privada. Troque o endereço no OBS. Guarde uma cópia separada dos seus modelos.

## WebView {#webview}

Uma WebView de confiança pode emitir um CustomEvent `tiktools:overlay` com um envelope `live.event` em `detail`. Envie os campos de exibição ao Stage Engine e cancele a assinatura ao fechar a tela.

```ts
import { connectOverlay, webViewSource } from '@tiktools/overlay-sdk'

const stop = connectOverlay(webViewSource(window), (signal) => {
  player.signal(signal.name, signal.data, signal.id)
})
window.addEventListener('pagehide', stop, { once: true })
```

## Cloud {#use-the-cloud-library}

O proxy local é somente leitura. O SDK filtra o histórico e IDs duplicados. Um futuro provedor Cloud poderá implementar `OverlaySource` com suas próprias permissões. Esta versão ainda não transmite pelo Cloud.

[Overlay SDK 0.1.2](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.1.2/overlay-sdk)
