---
title: "RemakeLive Studio Overlay SDK"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: "pt"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "a27ea6af948709035acf68d10c502b2303d4d4bbdc5bf8328e36f0e521c59c8a"
translationRevision: "3bb0b42a6f7f35fe2f6a51f99e60e3b23c63575b3163bf9ed620f6019ac54f62"
order: 170
---

# RemakeLive Studio Overlay SDK {#overlay-sdk}

## OBS {#goal-and-prerequisites}

Com Bun e Node.js 22 ou superior, execute estes comandos em uma pasta de projeto. Deixe o terminal aberto. Um presente simulado aparece a cada quatro segundos.

```sh
bun add https://github.com/RemakeLive/remakelive-studio-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

Use a URL privada do SDK de overlays local como fonte de navegador do OBS no mesmo computador. Não a compartilhe.

[Configurar uma fonte de navegador no OBS](../user/overlays/index.md)

<GuideWalkthrough ids="webStageAlerts" />

## LIVE {#design-and-preview}

Para receber eventos LIVE, pare a simulação com <kbd>Ctrl</kbd> + <kbd>C</kbd>. Abra o RemakeLive Studio com uma conta conectada e execute este comando com a CLI no PATH.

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

## Comandos e callbacks tipados {#typed-commands}

Compartilhe um contrato entre a interface e o host. O TypeScript infere argumentos, resultados e callbacks de assinatura. O pacote inclui declarações e mapas para o código-fonte. O decodificador retorna undefined para rejeitar um valor.

```sh
bun add https://github.com/RemakeLive/remakelive-studio-plugin-sdk/releases/download/plugin-sdk-v4.1.0/tiktools-plugin-sdk-4.1.0.tgz
```

```ts
import { command, definePluginApi } from '@tiktools/plugin-sdk/web'

const text = (x: unknown) => typeof x === 'string' && x.length < 80 ? x : undefined
const api = definePluginApi({
  commands: { greet: command(text, text) },
  events: { changed: text },
})
const { port1, port2 } = new MessageChannel()
const host = api.serve(port1, { greet: name => 'Hello ' + name })
const client = api.connect(port2)
const off = client.on('changed', value => console.log(value))
host.emit('changed', 'Luna')
await client.call('greet', 'Luna')
off()
client.dispose()
host.dispose()
```

Use um canal privado por instância. Verifique o pacote e o quadro antes de aceitar a porta. Registre apenas os comandos aceitos. O destino web não herda permissões do desktop.

## Cloud {#use-the-cloud-library}

O proxy local é somente leitura. O SDK filtra o histórico e IDs duplicados. Um futuro provedor Cloud poderá implementar `OverlaySource` com suas próprias permissões. Esta versão ainda não transmite pelo Cloud.

[Overlay SDK 0.2.0](https://github.com/RemakeLive/remakelive-studio-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)
