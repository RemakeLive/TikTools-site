---
title: "Preparar superposiciones para OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "es"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6fbaa29ecb2add39690a72c0fc746138579c2a25700f02b41f96b1804c7b8cf2"
translationRevision: "82f529e41c11d892165f55771a2f3d91a398722682964419a3cc5021ee2b3bbb"
order: 10
---

# Preparar superposiciones para OBS {#prepare-overlays-for-obs}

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

Los ajustes del plugin de escritorio y los proyectos del editor usan archivos distintos. Recrea la alerta con el mismo ID.

<DocSteps>

1. Descarga [tiktools.stage-alerts-0.7.2.plugin](https://github.com/RemakeLive/plugins-example-tiktools/releases/download/stage-alerts-v0.7.2/tiktools.stage-alerts-0.7.2.plugin) desde [Stage Alerts 0.7.2](https://github.com/RemakeLive/plugins-example-tiktools/releases/tag/stage-alerts-v0.7.2). El plugin de escritorio se distribuye sin firma. Verifica el editor y compara el SHA-256 del archivo con el de [SHA256SUMS.txt](https://github.com/RemakeLive/plugins-example-tiktools/releases/download/stage-alerts-v0.7.2/SHA256SUMS.txt) antes de instalarlo en **Plugins**. El archivo `.tgz` se usa para compilar la versión web.
2. Activa **Stage Alerts**, abre su pestaña y pulsa **Nuevo proyecto**. Escribe `main` o tu propio identificador en **ID del proyecto**, pulsa **Probar** y luego **Guardar proyecto**. Si guardas con otro ID, se crea una copia.
3. En **Automatizaciones**, elige una plantilla de regalo, seguidor, chat o ganador del ranking. Usa el mismo ID, configura el mensaje y la duración en la acción y activa tanto el evento como la acción. Las plantillas nuevas muestran el apodo del espectador cuando está disponible. Mantén el proyecto guardado abierto en la pestaña del plugin para recibir sus alertas.

</DocSteps>

## OBS {#goal-and-prerequisites}

| Para probar | Abre |
| --- | --- |
| Navegador | [TikTools en el navegador](../web-app.md#stage) → Stage Alerts → OBS |
| Escritorio | Overlay SDK → OBS |

Para añadir una fuente de navegador en OBS, usa el SDK local de overlays. Con Bun y Node.js 22 o posterior, ejecuta estos comandos en la carpeta de un proyecto y deja la terminal abierta. Aparecerá un regalo simulado cada cuatro segundos.

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

Usa la URL privada del SDK de overlays local como fuente de navegador de OBS en el mismo equipo. No la compartas.

## LIVE {#design-and-preview}

Para recibir eventos LIVE, detén la prueba con Ctrl+C y conecta tu canal en TikTools de escritorio. Con la CLI disponible en el PATH, ejecuta este comando.

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

Si la fuente queda en blanco, revisa la terminal y prueba la simulación. Cada reinicio genera una URL privada nueva. Actualízala en OBS. Guarda una copia aparte de tus plantillas.

## Cloud {#use-the-cloud-library}

[TikTools en el navegador](../web-app.md#stage) → Stage Alerts → OBS

El proxy local es de solo lectura. El SDK filtra el historial y los ID duplicados.

[Overlay SDK 0.2.0](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)
