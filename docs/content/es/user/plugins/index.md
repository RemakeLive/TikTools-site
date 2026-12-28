---
title: "Instalar y administrar plugins"
docId: "user.plugins.index"
translationKey: "user.plugins.index"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "41c4fc9116e2cb89faad394c5ec1bf43e808e07ee91d10fc09327ff90100e6a7"
translationRevision: "3bfba9d203b379356e2b150051b70806f36a474808219a76d3f97588bcd542a6"
order: 10
---

# Instalar y administrar plugins {#install-and-manage-plugins}

## Pruébalo aquí {#goal-and-prerequisites}

| Para probar | Abre |
| --- | --- |
| Navegador | [Plugins de voz y moderación](../web-app.md#actions) · [instalar Stage Alerts para OBS](../web-app.md#stage) |
| Escritorio | **Plugins** → **Explorar** |
| **Automatizaciones** | [Plantillas y perfiles](../automations/templates.md) |

<TourFrame id="plugin" locale="es" title="Demo de plugins" />

## Revisar antes de activar {#review-before-enabling}

Un plugin nativo puede ejecutar código en tu equipo. Revisa quién lo publica, el entorno, la compatibilidad, la firma y los permisos antes de instalarlo.

<DocSteps>

1. **Plugins** → **Explorar** → `hotkeys`
2. **Instalar** → Espera el resultado del trabajo de instalación.
3. Abre **Ajustes** o **Conexión** en el plugin. Introduce la dirección del servicio y las credenciales solo en sus campos. Si hay una prueba de conexión, ejecútala.
4. Activa el plugin y comprueba si aparecen sus acciones o páginas. Crea una [regla de registro](../automations/first-rule.md) limitada antes de vincular una acción externa potente.

</DocSteps>

<TourFrame id="pluginSetup" locale="es" title="Guía interactiva: Configurar un plugin" />

## Elegir cómo se actualizan los plugins {#choose-how-plugins-update}

**Plugins** → **Preferencias**

| Ajuste | Ejemplo |
| --- | --- |
| **Canal** | **Estable** / **Beta** |
| **Actualizaciones automáticas** | **Avisarme** |
| **Comprobar cada** | `24 h` (1–168 h) |
| **Permitir instalar paquetes locales** | `.plugin` |
| **Versiones** | **Mantener esta versión (fijar)** |

<details>
<summary>Más opciones</summary>

**Actualizaciones automáticas** es una de estas opciones: **No comprobar**, **Avisarme**, **Instalar correcciones automáticamente** o **Instalar correcciones y novedades automáticamente**.

Para cambiar los valores de un plugin instalado desde un registro, abre sus detalles, ve a **Versiones** y cambia su propio canal y su ajuste de actualización automática, o selecciona **Mantener esta versión (fijar)** para que no avance. Los mismos controles existen como `tiktools plugin policy`, `plugin pin` y `plugin unpin`. Una actualización que pide permisos nuevos o una versión mayor nueva siempre espera tu revisión, sea cual sea el ajuste.

</details>

## Conexiones de servidor y webhooks de Cloud {#server-connections-and-cloud-webhooks}

**Conexiones** → **Conexiones de servidor** → **Servidores**

Elige un servidor, ajusta la conexión y ejecuta la prueba si está disponible.

<details>
<summary>Webhooks</summary>

[sesión de Cloud](../cloud/account.md) → **Conexiones** → **Webhooks**

1. Escribe un nombre de conexión de 1 a 120 caracteres y selecciona **Crear webhook**.
2. Copia ahora la dirección de entrega y el secreto de firma. El secreto se muestra una sola vez: usa **Copiar secreto**, guárdalo donde el servicio externo guarda sus secretos de firma y selecciona **Listo**.
3. Cada conexión indica si está **Activa** o **Revocada**. **Eventos** lista las entregas recientes que recibió y **Desconectar** (seguido de **Confirmar desconexión**) la revoca.

</details>

## Plugins que puedes encontrar {#plugins-you-may-find}

<details>
<summary>Hotkeys · Minecraft · PEAK · R.E.P.O. · Sonora · Text Intelligence</summary>

| Plugin | Qué hace | Notas de configuración |
| --- | --- | --- |
| Hotkeys (`hotkeys`) | Publica eventos de atajos globales y secuencias de teclas (`hotkey.pressed`) que las automatizaciones pueden usar como disparador, e informa del estado del oyente como `hotkey.status`. | Solo escritorio. Usa un complemento nativo, así que revisa su nivel de confianza antes de activarlo. |
| Minecraft Server (`minecraft.server`) | Controla un servidor local de Minecraft mediante el mod CommandAPI: dar objetos, generar mobs, aplicar efectos, cambiar el clima, enviar mensajes y ejecutar comandos. | Define la **URL del servidor**; su puerto cambia en cada inicio de Minecraft salvo que lo fijes en el juego. No hay sonda de conexión, así que usa una prueba de acción. |
| PEAK Game (`peak.game`) | Controla PEAK mediante su PEAKapi local: genera objetos, entidades y peligros, y elimina lo que creó la API. | Inicia PEAK una vez con BepInEx y PEAKapi, y luego usa **Conectar automáticamente** en su página de conexión para importar el token. |
| R.E.P.O. Game (`repo.game`) | Controla R.E.P.O. mediante su API REST local: genera enemigos, objetos, valiosos y mejoras, cura o revive a un jugador y elimina los enemigos generados por la API. | Inicia R.E.P.O. una vez con REPOapi y luego usa **Conectar automáticamente** en su página de conexión. |
| Sonora (`sonora`) | Controla un reproductor Sonora en ejecución: buscar y reproducir, buscar y poner en cola, reproducir, pausar, siguiente y anterior. | Deja vacía la ruta del socket para usar el socket de control predeterminado del reproductor. |
| Text Intelligence (`textintel`) | Procesador previo al filtrado que analiza los comentarios del chat y los nombres de los espectadores con un motor local antes de que se ejecuten los filtros de automatización. Las anotaciones aparecen en `event.intel` y los campos originales nunca cambian. | Elige qué analizar en sus ajustes. Si el análisis falla, el evento original pasa sin cambios. |

</details>

## Comprueba el resultado {#expected-result-and-status}

**Automatizaciones** → **Acciones** → **Nueva acción…** → [regla de registro](../automations/first-rule.md)

## Si algo falla {#recovery}

Ante un fallo, lee el error del trabajo para identificar incompatibilidad, firma, entorno o descarga. Evita debilitar la verificación para eliminar un aviso. Si una actualización falla, revisa las versiones conservadas y usa la reversión cuando esté disponible. Comprueba automatizaciones dependientes antes de desactivar o desinstalar. Conserva [copias](../preferences/backups.md) de datos y configuración antes de eliminarlos.

## Operaciones de línea de comandos {#command-line-operations}

<details>
<summary>Ver comandos y opciones</summary>

[referencia completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-plugin.es.md-->

<!--@include: @/../.generated/cli-domain-registry.es.md-->

<!--@include: @/../.generated/cli-domain-processor.es.md-->

</details>
