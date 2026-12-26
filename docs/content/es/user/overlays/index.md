---
title: "Preparar superposiciones para OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "es"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f16e93b3c5b9600b00cb19bdeb7e3ac3efceb78359c71ea06d3b521a43fe0ab5"
translationRevision: "f5ba59164097c428f4568d5c40768a31e5ba530e5ed5ed4458ec51423c296304"
order: 10
---

# Preparar superposiciones para OBS {#prepare-overlays-for-obs}

## Probar alertas en la demo {#demo-alerts}

En **Plugins → Explorar**, busca **Overlay Preview**, revisa los permisos e instala el plugin simulado. El editor se abre con las alertas de regalos y seguidores activas. Cambia el mensaje y pulsa **Guardar y lanzar** para probarlo. También puedes cerrar el editor y pulsar **Reproducir** para ver las alertas con eventos ficticios. La instalación dura hasta que recargas la demo y no conecta con OBS.

## OBS {#goal-and-prerequisites}

Con Bun y Node.js 22 o superior, ejecuta estos comandos en una carpeta de proyecto. Deja la terminal abierta. Verás un regalo simulado cada cuatro segundos.

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.1.2/tiktools-overlay-sdk-0.1.2.tgz
bun x --no-install tiktools-overlay --demo
```

Usa la URL privada del SDK de overlays local como fuente de navegador de OBS en el mismo equipo. No la compartas.

## LIVE {#design-and-preview}

Para recibir eventos LIVE, detén la prueba con Ctrl+C. Abre TikTools con una cuenta conectada y ejecuta este comando con la CLI disponible en el PATH.

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

Si la fuente queda en blanco, revisa la terminal y prueba la simulación. Cada reinicio genera una URL privada nueva. Actualízala en OBS. Guarda una copia aparte de tus plantillas.

## Cloud {#use-the-cloud-library}

El proxy local es de solo lectura. El SDK filtra el historial y los ID duplicados. Un futuro proveedor Cloud podrá implementar `OverlaySource` con sus propios permisos. Esta versión todavía no incluye la entrega por Cloud.

[Overlay SDK 0.1.2](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.1.2/overlay-sdk)
