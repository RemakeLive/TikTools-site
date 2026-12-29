---
title: "RemakeLive Studio en el navegador"
docId: "user.start.web-app"
translationKey: "user.start.web-app"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "2efe8e20d3472c139a883c1587ac782a34cabf68452896f5170874b7be9a070b"
translationRevision: "b6743850839d27b4092b6e5b4776a1ff41247a5b303b4052f50700ab9d055b25"
order: 5
---

# RemakeLive Studio en el navegador {#web-app}

<a href="../../app/login.html?locale=es" target="_blank" rel="noopener">Iniciar sesión en RemakeLive Studio</a> · Puedes volver a la portada con la sesión iniciada. Mantén abierta la pestaña de la app para que funcionen las automatizaciones.

Para vincular **Google**, elige la cuenta de Google que usa el mismo correo que tu cuenta de Studio. Confirma una vez con tu contraseña actual de Studio. Después podrás entrar de las dos formas y conservarás tus perfiles y documentos.

[Configura el saludo](#profile) para que `!hello` deje un mensaje en el registro de RemakeLive Studio sin publicarlo en el chat.

## Conecta un LIVE público {#connect}

<GuideWalkthrough ids="webConnection feed feedInspector" />

<DocSteps>

1. Abre <a href="../../app/?locale=es" target="_blank" rel="noopener">RemakeLive Studio web</a>. Inicia sesión o pulsa **Crear cuenta** con un correo y una contraseña de 8 a 128 caracteres. La [demo](first-live.md#connect) usa eventos ficticios. Con tu cuenta de RemakeLive Studio accedes a tu propio espacio.
2. **Conexiones** → Busca un LIVE público o escribe el usuario del creador → **Conectar**
3. **Feed en vivo** → Espectador → Puntos → **Analíticas**. Al desconectar se borran los totales y las estadísticas de la sesión.

</DocSteps>

### Conecta Kick y prueba un canje {#kick}

En **Conexiones → Kick**, pulsa **Conectar**. Si el canal necesita autorización, elige **Continuar con Kick** para vincular tu propio canal. Tu sesión de Studio ya está iniciada. Como invitado solo puedes acceder a canales aprobados.

Activa **Reconectar al recargar** para reanudar la conexión en esta pestaña y reintentar ante cortes temporales. Desconectar detiene el flujo de eventos. Cerrar sesión en Studio conserva el vínculo con tu cuenta. El servidor cifra el permiso y lo guarda hasta 30 días desde el último guardado o renovación. Para desvincular tu canal, desconecta y pulsa **Revocar acceso a Kick**. Si caduca el permiso o Kick lo revoca, vuelve a autorizar.

**Eventos de Kick conectados** indica que Studio puede recibir eventos nuevos incluso sin emitir en directo. Prueba a canjear una recompensa como *Saludo*. Comprueba su coste y estado en el feed. Los puntos del canal de Kick y el saldo de fidelidad de Studio son independientes.

Para mostrar una alerta en el navegador, instala **Stage Alerts**, guarda un overlay y crea una acción **Mostrar alerta** con un saludo fijo. En **Automatizaciones**, elige **Canje de Kick aceptado**, filtra por `event.data.content` igual a `Saludo` y vincula la acción. Activa y guarda la regla. Solo se ejecuta cuando se acepta el canje. Pruébala en una escena privada.

Cada regalo de KICKs aparece junto a su mensaje en una sola fila. En una acción de regalo usa <code v-pre>{{event.data.giftAmount}}</code> para el importe y <code v-pre>{{event.data.comment}}</code> para el mensaje opcional. Usa un texto fijo si prefieres evitar mostrar mensajes del público. Las altas, renovaciones y suscripciones regaladas usan el evento de suscripción.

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
2. **Plantillas… → Comando específico** → `!hello` → Aplicar → **Guardar**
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
| `!hello` · `!HELLO Ana` | `Hola Ana` |
| `/hello` · `!helloworld` | Sin saludo |

[Plantillas de comandos](automations/recipes.md#match-a-chat-command)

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

Empieza con la voz del dispositivo y el filtro de chat. Para cargar un modelo, abre el plugin en cada pestaña y pulsa **Descargar** (Local TTS ≈ 380 MiB, Neural Moderation ≈ 392 MiB). Si ya tienes los archivos, despliega **Importar manualmente → Elegir archivos**. Puedes añadirlos por partes. La carga empieza cuando todos aparecen marcados.

El modelo revisa los comentarios que coinciden con el filtro y tienen hasta 220 caracteres. Si el riesgo es bajo, el mensaje pasa. Si es medio o alto, se aplica la acción elegida. En comentarios más largos, o si el modelo está ocupado o falla, se aplica el filtro original.

</details>

## Usa Stage Alerts {#stage}

<GuideWalkthrough ids="webPlugins webStageAlerts" />

<DocSteps>

1. **Plugins → Plugins web → Stage Alerts** → **Instalar** o **Abrir**
2. Busca un proyecto guardado en el selector o abre **Nuevo** y elige **Nueva tarjeta 3D** o **Nuevo texto**.
3. **Regalo** → `¡Gracias {name} por {gift}!` → Ajusta **Color** y **Duración** y revisa la **Vista previa** → **Guardar overlay**
4. Despliega **Fuente de navegador**. Pulsa **Crear y copiar URL** o **Copiar URL del overlay**. Pega el enlace privado en una fuente de navegador.
5. Fuera de emisión, cambia a **Salida del overlay** y pulsa **Probar**. La alerta llegará a todas las fuentes conectadas.

</DocSteps>

Si se filtra el enlace, pulsa **Rotar token** y actualiza cada fuente o usa **Revocar token** para cortar el acceso.

Los proyectos existentes conservan sus ID y enlaces de los overlays, incluidos `stage-alerts` y `overlay-caption`. Cada proyecto nuevo tiene su propio enlace.

Cada overlay guarda las últimas 128 alertas en **Free** o 512 en **Pro** para recuperar las que falten al reconectar.

[Lleva una tarjeta 3D a la app de escritorio con JSON para escritorio](overlays/index.md#stage-transfer)

<details>
<summary>Abrir la alerta actual en Stage Studio</summary>

Pulsa **Stage Studio**. Exporta el diseño completo como JSON o HTML antes de cerrar el editor o aplicar el estilo.

**Aplicar estilo** copia al borrador solo el color y la duración (2, 5 o 10 segundos). Pulsa **Guardar overlay** para actualizar la salida del overlay a través del servidor.

</details>

<details>
<summary>Escuchar o filtrar por regla</summary>

Con un LIVE conectado, activa **Enviar eventos nuevos al overlay** para mostrar todos los eventos del tipo elegido. Cambiar el evento o el mensaje detiene la escucha.

Para mostrar solo los saludos, deja la escucha desactivada. Vincula **Mostrar alerta** a `Saludo`, elige el proyecto guardado y pega la plantilla de saludo con llaves dobles en el texto de la acción.

</details>

## Consulta y traslada documentos guardados {#documents}

<DocSteps>

1. Abre **Ajustes → Cuenta y Cloud → Mis documentos**. Busca por nombre o identificador, filtra por tipo y ordena por nombre o tamaño. Selecciona una fila JSON para consultar la revisión guardada.
2. Usa el icono de descarga para un archivo. **Descargar ZIP** incluye todos los JSON descargables, incluso si filtras la lista. Extrae el ZIP antes de importar.
3. Pulsa **Importar JSON**, elige un archivo y abre **Revisar cambios**. Descarga la versión actual antes de reemplazarla.
4. Confirma el guardado. Las preferencias se aplican al instante. Cada overlay importado recibe otro identificador y necesita su propio enlace privado.

</DocSteps>

**Importar JSON** también acepta archivos de Stage Alerts v2 de escritorio sin imágenes personalizadas. Cada archivo crea un proyecto 3D nuevo.

Al reemplazar las automatizaciones cambias todos los perfiles, reglas, variables y valores de puntos. Los eventos importados quedan desactivados. Revisa las acciones antes de activarlos. Los plugins se instalan por separado.

## Exporta tu perfil o elimina tu cuenta {#privacy}

Abre **Ajustes → Cuenta y Cloud → Privacidad y datos**. **Descargar perfil** guarda tu ID, correo, métodos de acceso y plan en JSON. Usa **Descargar ZIP** por separado para los documentos. Mantén ambos archivos en privado.

Pulsa **Eliminar cuenta**, marca la casilla y escribe tu contraseña actual o elige la cuenta de Google vinculada. Aún puedes cancelar. Al confirmar **Eliminar cuenta** se borran permanentemente del servicio activo tu perfil, documentos en la nube, plan e historial de overlays. Las sesiones y los enlaces de los overlays dejan de funcionar. Se conservan tu cuenta de Google, las copias locales y los respaldos externos.

## Si falta algo {#troubleshooting}

<GuideWalkthrough ids="webAccount webSettings" />

- **No aparece el canal.** Comprueba el usuario y que el creador esté en directo. Desconecta cualquier emisión activa en tu cuenta. Si alcanzas el límite de conexiones, espera un minuto antes de reintentar. Las salas que requieren una sesión de TikTok necesitan la [app de escritorio](installation.md).
- **Faltan cambios.** Abre el perfil guardado en la misma cuenta. Si otra pestaña cambió la copia en la nube, conserva el texto de tu borrador antes de recargar la versión nueva.
- **Solo en escritorio.** Los plugins nativos, los atajos globales y las acciones HTTP salientes requieren la app de escritorio. Borra la búsqueda en **Plugins** para ver el enlace de descarga.
