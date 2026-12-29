---
title: "RemakeLive Studio Overlay SDK"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: "es"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "5bccf080ae076461cda29dff5eaede0dc69a74489c41c25ae3d32526bb08e7d0"
translationRevision: "fab145092809d7fff14d6c94303586865162d57434d6539752ecf8faa9598626"
order: 170
---

# RemakeLive Studio Overlay SDK {#overlay-sdk}

## Fuente de navegador {#goal-and-prerequisites}

Con Bun y Node.js 22 o superior, ejecuta estos comandos en una carpeta de proyecto. Deja la terminal abierta. Verás un regalo simulado cada cuatro segundos.

```sh
bun add https://github.com/RemakeLive/remakelive-studio-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

Usa la URL privada del SDK de overlays local como fuente de navegador en el mismo equipo. No la compartas.

[Configurar una fuente de navegador](../user/overlays/index.md)

<GuideWalkthrough ids="webStageAlerts" />

## LIVE {#design-and-preview}

Para recibir eventos LIVE, detén la prueba con <kbd>Ctrl</kbd> + <kbd>C</kbd>. Abre RemakeLive Studio con una cuenta conectada y ejecuta este comando con la CLI disponible en el PATH.

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

Si la fuente queda en blanco, revisa la terminal y prueba la simulación. Cada reinicio genera una URL privada nueva. Actualízala en cada fuente. Guarda una copia aparte de tus plantillas.

## WebView {#webview}

Una WebView de confianza puede emitir un CustomEvent `tiktools:overlay` con un evento `live.event` en `detail`. Envía los campos de presentación a Stage Engine y cancela la suscripción al cerrar la vista.

```ts
import { connectOverlay, webViewSource } from '@tiktools/overlay-sdk'

const stop = connectOverlay(webViewSource(window), (signal) => {
  player.signal(signal.name, signal.data, signal.id)
})
window.addEventListener('pagehide', stop, { once: true })
```

## Comandos y callbacks tipados {#typed-commands}

Comparte un contrato entre tu interfaz y el host. TypeScript infiere los argumentos, los resultados y los callbacks de cada suscripción. El paquete incluye declaraciones y mapas al código fuente. Devuelve undefined desde un decodificador para rechazar un valor.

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

Usa un canal privado por instancia. Verifica el paquete y el marco antes de aceptar su puerto. Registra solo los comandos admitidos. El destino web no hereda permisos de escritorio.

## Cloud {#use-the-cloud-library}

El proxy local es de solo lectura. El SDK filtra el historial y los ID duplicados. Un futuro proveedor Cloud podrá implementar `OverlaySource` con sus propios permisos. Esta versión todavía no incluye la entrega por Cloud.

[Overlay SDK 0.2.0](https://github.com/RemakeLive/remakelive-studio-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)
