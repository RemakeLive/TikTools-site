---
title: "Preparar superposiciones para OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "es"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "8c032f3de1871b5f2cc115dd2666057574ea3394d70ea815ab3eb0410e749540"
translationRevision: "79ff3fb232dcd7e43f120fe9bd4107eafceff80664312023aff25003117c5ee1"
order: 10
---

# Preparar superposiciones para OBS {#prepare-overlays-for-obs}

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
