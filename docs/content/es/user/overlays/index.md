---
title: "Preparar superposiciones para OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "es"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "c5e8b5c154b562c317ddaf1c2572e7d885ce5d38cdfe584209d8f4eaa3ef2477"
translationRevision: "b4839241ff04891b4a82c6d3d98a2c87f87fd6e6ae4ae23d4abe7cc3217df0b8"
order: 10
---

# Preparar superposiciones para OBS {#prepare-overlays-for-obs}

## Probar alertas en la demo {#demo-alerts}

Cuando la demo está visible, el cursor virtual puede conectar, instalar el paquete local y reproducir una alerta. Si intervienes, la guía te cede el control y se reanuda tras unos segundos de inactividad. Pulsa pausa para detenerla. Si usas movimiento reducido, pulsa ▶ para empezar.

Escribe un nombre de ejemplo y pulsa Conectar. En Probar alertas puedes crear tu primera alerta. Revisa e instala **Stage Alerts**. En la pestaña del plugin, elige un evento, ajusta el mensaje y la duración y pulsa Reproducir. Activa **Escuchar** para recibir eventos ficticios. Cada proyecto tiene su propio ID y empieza con la escucha desactivada. El editor y la alerta flotante usan la misma plantilla 3D.

Usa **Copiar componente** para obtener la capa Vue seleccionada. Guarda el proyecto con Ctrl/Cmd+S antes de recargar. **Copiar URL local** funciona entre pestañas del mismo perfil de navegador mientras la demo independiente siga abierta. En **Automatizaciones**, pega un componente Vue de confianza en **Plantilla rápida** y pulsa **Probar una vez**.

## Pasar una alerta al escritorio {#stage-transfer}

Los proyectos de Stage Engine y los ajustes del plugin de escritorio usan formatos JSON distintos. Recrea la regla en el escritorio con el mismo ID de documento.

En la aplicación de escritorio, busca `RemakeLive/plugins-example-tiktools` en **Plugins → Explorar** y selecciona `tiktools.stage-alerts`. También puedes instalar el archivo descargado.

Descarga [Stage Alerts 0.4.0](https://github.com/RemakeLive/plugins-example-tiktools/releases/tag/stage-alerts-v0.4.0) para TikTools 4.8.0-alpha.4. Este plugin opcional se distribuye sin firma. Verifica el editor y el SHA-256 antes de revisar el archivo `.plugin` en **Plugins**. Habilítalo y abre **Stage Alerts**. Escribe el ID del documento y pulsa **Save document**.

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
