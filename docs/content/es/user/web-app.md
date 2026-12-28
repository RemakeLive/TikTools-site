---
title: "TikTools en el navegador"
docId: "user.start.web-app"
translationKey: "user.start.web-app"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "50082650b432ff47882fe6fb87fe3cf87b28b1c9370a336a7968c1db27da7577"
translationRevision: "c1ccf468b1dfc1b492c804ddf0e5c94cd464f296faf5d6dffb16d8b78204bfab"
order: 5
---

# TikTools en el navegador {#web-app}

<a href="../../app/login.html?locale=es" target="_blank" rel="noopener">Iniciar sesión en TikTools</a> · Puedes volver a la portada con la sesión iniciada. Mantén abierta la pestaña de la app para que funcionen las automatizaciones.

[Configura el saludo](#profile) para que `!hello` deje un mensaje en el registro de TikTools sin publicarlo en el chat.

## Conecta un LIVE público {#connect}

<GuideWalkthrough ids="webConnection feed feedInspector" />

<DocSteps>

1. Abre <a href="../../app/?locale=es" target="_blank" rel="noopener">TikTools web</a>. Inicia sesión o pulsa **Crear cuenta** con un correo y una contraseña de 8 a 128 caracteres. La [demo](first-live.md#connect) usa eventos ficticios. Con tu cuenta de TikTools accedes a tu propio espacio.
2. **Conexiones** → Busca un LIVE público o escribe el usuario del creador → **Conectar**
3. **Feed en vivo** → Espectador → Puntos → **Analíticas**. Al desconectar se borran los totales y las estadísticas de la sesión.

</DocSteps>

## Prepara un saludo {#profile}

<GuideWalkthrough ids="webVariables" />

<DocSteps>

1. **Automatizaciones** → **Nuevo perfil…** → `Chat`
2. **Variables** → **Añadir global** → `greeting` → Texto → `Hola` → **Guardar globales**
3. **Acciones → Nueva acción…** → **Escribir en el registro** → Nombre `Bienvenida` → Pega la plantilla de abajo en **Mensaje** → **Guardar**

</DocSteps>

```text
{{ globals.greeting }} {{ event.user.nickname }}
```

Activa la acción. Todos los perfiles comparten las globales. Evita guardar secretos en ellas.

## Filtra un comentario {#rule}

<DocSteps>

1. **Eventos → Nuevo evento** → `Saludo` → **Alguien comenta** → `Bienvenida`
2. **Plantillas… → Mensaje contiene texto** → `!hello` → Aplicar → **Guardar**
3. **Probar evento → Editar datos y accionar** → Pega este JSON → **Prueba (sin ejecutar)** → `Hola Ana`

</DocSteps>

```json
{
  "type": "live.chat",
  "user": { "uniqueId": "ana", "nickname": "Ana" },
  "data": { "comment": "!hello" }
}
```

Una prueba real puede reproducir audio o enviar alertas. Los eventos de prueba no cambian saldos.

Activar → **Confirmar cambio** → **Ejecuciones recientes**

| Prueba | Resultado |
| --- | --- |
| `!hello` | `Hola Ana` |
| `buen día` | Sin saludo |

## Prueba cada acción web por separado {#actions}

<GuideWalkthrough ids="webBonus webEvents webSpeak webModerate webPoints webAnalytics" />

En **Plugins**, instala **Local TTS** para leer en voz alta o **Neural Moderation** para filtrar el chat. Vuelve a **Automatizaciones** y vincula una acción a la vez. Desactiva la selección aleatoria.

| Ajuste | Ejemplo |
| --- | --- |
| **Leer en voz alta** | Plantilla de saludo · Voz local · 240 caracteres · cola de 3 |
| **Dar puntos extra** | +10 · 30 s por espectador |
| **Moderar chat** | **Alguien comenta** → `!quiet` → 0 s |

Crea otra regla y prueba `!hello !quiet`. **Ocultar mensaje** excluye el mensaje del feed, los puntos y las acciones. **Silenciar voz** omite solo la lectura. El mensaje sigue en TikTok.

<details>
<summary>Cuándo cargar un modelo ONNX</summary>

Empieza con la voz del dispositivo y el filtro de chat. Para usar un modelo, abre el plugin en cada pestaña y elige entre descargarlo o cargar archivos locales. Local TTS ocupa unos 399 MB y Neural Moderation, unos 411 MB.

El modelo revisa los comentarios que coinciden con el filtro y tienen hasta 220 caracteres. Si el riesgo es bajo, el mensaje pasa. Si es medio o alto, se aplica la acción elegida. En comentarios más largos, o si el modelo está ocupado o falla, se aplica el filtro original.

</details>

## Usa Stage Alerts o un rótulo en OBS {#stage}

<GuideWalkthrough ids="webPlugins webStageAlerts" />

<DocSteps>

1. En **Plugins**, busca en **Plugins web** **Stage Alerts** y pulsa **Instalar** o **Abrir**. Selecciona el primer proyecto, `stage-alerts`, o crea otro overlay para hacer pruebas.
2. **Regalo** → `¡Gracias {name} por {gift}!` → **Guardar overlay**
3. La **Vista previa** muestra tus cambios. La **Salida para OBS** espera una alerta. Pulsa **Probar** fuera de emisión. La prueba llegará a todas las fuentes conectadas.
4. Pulsa **Crear y copiar URL** o **Copiar URL del overlay**. Pega el enlace en una fuente de navegador de OBS. Mantenlo en privado. Si se filtra, pulsa **Rotar token** y actualiza OBS o usa **Revocar token** para cortar el acceso.

</DocSteps>

Para mostrar un rótulo en la parte inferior, instala **Overlay declarativo** desde **Plugins**. Elige un regalo, un nuevo seguidor o un mensaje de chat como disparador. Escribe el texto y ajusta **Color** y **Duración**. Pulsa **Guardar overlay** antes de probarlo. Comprueba la **Salida para OBS** y copia en OBS la URL de este proyecto.

<details>
<summary>Escuchar o filtrar por regla</summary>

Con un LIVE conectado, activa **Enviar eventos nuevos al overlay** para mostrar todos los eventos del tipo elegido. Cambiar el evento o el mensaje detiene la escucha.

Para mostrar solo los saludos de `!hello`, deja la escucha desactivada. Vincula **Mostrar alerta** a `Saludo`, selecciona en la lista el proyecto guardado de Stage Alerts u Overlay declarativo y usa la plantilla con llaves dobles como texto de la acción.

</details>

## Consulta y traslada documentos guardados {#documents}

<DocSteps>

1. Abre **Ajustes → Cuenta y Cloud → Mis documentos**. Busca por nombre o identificador, filtra por tipo y ordena por nombre o tamaño. Selecciona una fila JSON para consultar la revisión guardada.
2. Usa el icono de descarga para un archivo. **Descargar ZIP** incluye todos los JSON descargables, incluso si filtras la lista. Extrae el ZIP antes de importar.
3. Pulsa **Importar JSON**, elige un archivo y abre **Revisar cambios**. Descarga la versión actual antes de reemplazarla.
4. Confirma el guardado. Las preferencias se aplican al instante. Cada overlay importado recibe otro identificador y necesita su propio enlace para OBS.

</DocSteps>

Al reemplazar las automatizaciones cambias todos los perfiles, reglas, variables y valores de puntos. Los eventos importados quedan desactivados. Revisa las acciones antes de activarlos. Los plugins se instalan por separado.

## Si falta algo {#troubleshooting}

<GuideWalkthrough ids="webAccount webSettings" />

- **No aparece el canal.** Comprueba el usuario y que el creador esté en directo. Desconecta cualquier emisión activa en tu cuenta. Si alcanzas el límite de conexiones, espera un minuto antes de reintentar. Las salas que requieren una sesión de TikTok necesitan la [app de escritorio](installation.md).
- **Faltan cambios.** Abre el perfil guardado en la misma cuenta. Si otra pestaña cambió la copia en la nube, conserva el texto de tu borrador antes de recargar la versión nueva.
- **Solo en escritorio.** Los plugins nativos, los atajos globales y las acciones HTTP salientes requieren la app de escritorio. Borra la búsqueda en **Plugins** para ver el enlace de descarga.
