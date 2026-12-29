---
title: "Preparar superposiciones"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "es"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f6a9fdb0abf13cbb44fa70eeff55a80f7de5f4961caf94e36478b0018edbdd97"
translationRevision: "806d9ba3bd698e15c4c7109bcf3504eb879eba530def98e33b9cf43a6a7a0b28"
order: 10
---

# Preparar superposiciones {#prepare-overlays-for-obs}

## Probar alertas en la demo {#demo-alerts}

[Primera conexión LIVE](../first-live.md) → **Conectar** → **Stage Alerts** → **Instalar**

<DocSteps>

1. Escribe un nombre de ejemplo y pulsa **Conectar**. En **Probar alertas**, revisa e instala **Stage Alerts**. Elige un regalo, un seguidor, un mensaje de chat o un ganador del ranking. Ajusta el mensaje y la duración y pulsa **Reproducir** para crear un proyecto. Verás la misma tarjeta 3D en Stage Engine y en la vista previa flotante.
2. Selecciona una escena y pulsa **Probar** para verla una vez. Activa **Escuchar** para que reaccione a eventos simulados. Cada proyecto empieza con la escucha desactivada y tiene su propio ID, por ejemplo `main` u `overlay-2`.

</DocSteps>

<details>
<summary>Más opciones</summary>

Cuando la demo está visible, el cursor virtual puede conectar, instalar el paquete local y reproducir una alerta. Si intervienes, la guía te cede el control y se reanuda tras unos segundos de inactividad. Pulsa pausa para detenerla. Si usas movimiento reducido, pulsa ▶ para empezar.

En la demo independiente, pulsa **Copiar URL local** y abre el enlace en dos pestañas del mismo perfil de navegador. Mantén abierta la demo. Ambas pestañas mostrarán la próxima prueba de la escena seleccionada. Al abrir la segunda, la primera sigue reproduciéndose. Para ver un solo proyecto en la vista previa de la demo, introduce su ID de documento.

Para probar una capa de Vue, pulsa **Copiar componente**. En **Automatizaciones → Plantilla rápida**, pega un componente de confianza y pulsa **Probar una vez**. La vista previa solo se ejecuta cuando lo pides.

</details>

## Pasar una alerta al escritorio {#stage-transfer}

[Respaldar y restaurar el trabajo local](../preferences/backups.md) → **Plugins** → **Stage Alerts**

En [Stage Alerts en la web](../web-app.md#stage), selecciona una tarjeta 3D y pulsa el icono de descarga **JSON para escritorio** junto a **Nuevo**. Así exportas el borrador actual para el plugin de escritorio. Stage Studio usa otro formato.

<DocSteps>

1. Descarga [tiktools.stage-alerts-0.7.2.plugin](https://github.com/RemakeLive/remakelive-studio-plugins/releases/download/stage-alerts-v0.7.2/tiktools.stage-alerts-0.7.2.plugin) desde [Stage Alerts 0.7.2](https://github.com/RemakeLive/remakelive-studio-plugins/releases/tag/stage-alerts-v0.7.2). El plugin de escritorio se distribuye sin firma. Verifica el editor y compara el SHA-256 del archivo con el de [SHA256SUMS.txt](https://github.com/RemakeLive/remakelive-studio-plugins/releases/download/stage-alerts-v0.7.2/SHA256SUMS.txt) antes de instalarlo en **Plugins**. El archivo `.tgz` se usa para compilar la versión web.
2. Activa **Stage Alerts**. Abre el proyecto correspondiente o elige **Nuevo proyecto** y escribe el ID exacto del archivo en **ID del proyecto**. Pulsa **Importar o exportar → Abrir JSON**, revisa la alerta con **Probar** y pulsa **Guardar proyecto**.
3. En **Automatizaciones**, elige una plantilla de regalo, seguidor, chat o ganador del ranking. Usa el mismo ID, configura el mensaje y la duración en la acción y activa tanto el evento como la acción. Las plantillas nuevas muestran el apodo del espectador cuando está disponible. Mantén el proyecto guardado abierto en la pestaña del plugin para recibir sus alertas.

</DocSteps>

## Fuente de navegador {#goal-and-prerequisites}

En TikTok LIVE Studio, añade una fuente **Enlace**. En otros programas puede llamarse **Navegador** o **Web**. Pega la URL privada completa, incluida la parte que sigue a `#`. Prueba sin emitir. Entre alertas, el fondo es transparente.

Para un iframe o WebView, usa un entorno de confianza que admita módulos de JavaScript, fetch, EventSource y transparencia. Permite que el reproductor conserve su origen. La URL local requiere acceso al mismo equipo. Una página HTTPS pública puede bloquear recursos locales.

| Para probar | Abre |
| --- | --- |
| Navegador | [RemakeLive Studio en el navegador](../web-app.md#stage) → Stage Alerts → Fuente de navegador |
| Escritorio | Overlay SDK → Fuente de navegador |

Para añadir una fuente de navegador, usa el SDK local de overlays. Con Bun y Node.js 22 o posterior, ejecuta estos comandos en la carpeta de un proyecto y deja la terminal abierta. Aparecerá un regalo simulado cada cuatro segundos.

```sh
bun add https://github.com/RemakeLive/remakelive-studio-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

Usa la URL privada del SDK de overlays local como fuente de navegador en el mismo equipo. No la compartas.

## LIVE {#design-and-preview}

Para recibir eventos LIVE, detén la prueba con Ctrl+C y conecta tu canal en RemakeLive Studio de escritorio. Con la CLI disponible en el PATH, ejecuta este comando.

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

Si la fuente queda en blanco, revisa la terminal y prueba la simulación. Cada reinicio genera una URL privada nueva. Actualízala en cada fuente. Guarda una copia aparte de tus plantillas.

El proxy local es de solo lectura. El SDK filtra el historial y los ID duplicados.

[Overlay SDK 0.2.0](https://github.com/RemakeLive/remakelive-studio-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)

Para mostrar tu tarjeta 3D o rótulo sin usar la nube, sigue la [guía del reproductor local de Stage](https://github.com/RemakeLive/remakelive-studio/blob/remake/scripts/dev/stage-local.md). Ejecuta `scripts/dev/stage-local.ts` desde el repositorio remakelive-studio con el overlay descargado. Recibe eventos nuevos del LIVE directamente, al margen de las reglas de automatización.

## Cloud {#use-the-cloud-library}

Abre [Stage Alerts en el navegador](../web-app.md#stage), elige la tarjeta 3D o el rótulo y copia su URL privada en una fuente de navegador. Haz una prueba fuera de emisión con la app web abierta.
