---
title: "Preparar superposiciones para OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "es"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "96ac400476929d25369f866107c4deb64871a54c7b9fa06424a3dacfdc768ae1"
translationRevision: "c0b14754b4dc3340f2241ce778d5b8602ab68c3a5b2c3bc0d1129dcfd98e9f39"
order: 10
---

# Preparar superposiciones para OBS {#prepare-overlays-for-obs}

## Probar alertas en la demo {#demo-alerts}

En **Plugins → Explorar**, busca **Stage Alerts**, revisa el paquete e instálalo. La demo verifica el mismo paquete que la aplicación de escritorio y abre su editor en un marco aislado. Edita el mensaje, pulsa **Play preview** y guarda con **Save document**. Cierra el editor y pulsa **Reproducir** para ver eventos ficticios. Puedes volver a abrir **Stage Alerts** desde la barra lateral. La instalación y los ajustes duran hasta que recargas la demo. El navegador no ejecuta código nativo ni se conecta a OBS.

Usa **Asistente de alertas** para guiarte durante la instalación. Marca **Listen during demo playback** en cada evento que quieras recibir. Para el audio, marca **Play sound**, elige el volumen y activa el sonido en la portada. **Play preview** envía la alerta a la página. En la demo independiente, abre la vista previa del overlay y pulsa **Repetir alerta**.

## Pasar una alerta al escritorio {#stage-transfer}

Antes de recargar la demo, selecciona **Move this document → Export JSON**. El archivo incluye tus imágenes. Conserva el ID del documento.

En la aplicación de escritorio, busca `RemakeLive/plugins-example-tiktools` en **Plugins → Explorar** y selecciona `tiktools.stage-alerts`. También puedes instalar el archivo descargado.

Descarga [Stage Alerts 0.4.0](https://github.com/RemakeLive/plugins-example-tiktools/releases/tag/stage-alerts-v0.4.0) para TikTools 4.8.0-alpha.4. Este plugin opcional se distribuye sin firma. Verifica el editor y el SHA-256 antes de revisar el archivo `.plugin` en **Plugins**. Habilítalo y abre **Stage Alerts**. Escribe el mismo ID, elige **Move this document → Open JSON**, revisa el borrador y pulsa **Save document**.

En **Automatizaciones**, crea una regla de regalo, seguimiento, chat o ganador del ranking desde una plantilla del plugin. Usa el mismo ID y activa el evento y la acción. Mantén abierta la vista del plugin para reproducir las alertas.

## OBS {#goal-and-prerequisites}

Con Bun y Node.js 22 o superior, ejecuta estos comandos en una carpeta de proyecto. Deja la terminal abierta. Verás un regalo simulado cada cuatro segundos.

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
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

[Overlay SDK 0.2.0](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)
