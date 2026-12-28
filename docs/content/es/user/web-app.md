---
title: "TikTools en el navegador"
docId: "user.start.web-app"
translationKey: "user.start.web-app"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "19651538bc94e870c52527fa2823087f42686dc3a7baedfb1de1f1a243ad62eb"
translationRevision: "752b1276a7878c43d645a1049ffdc9830b6a9d593a20399700056eb424cf5691"
order: 5
---

# TikTools en el navegador {#web-app}

Mantén la pestaña abierta. [Configura la regla](#profile) para que `!hello` guarde un saludo en el registro de TikTools sin publicarlo en el chat.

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

Vincula una acción a la vez. Desactiva la selección aleatoria.

| Ajuste | Ejemplo |
| --- | --- |
| **Leer en voz alta** | Plantilla de saludo · Voz local · 240 caracteres · cola de 3 |
| **Dar puntos extra** | +10 · 30 s por espectador |
| **Moderar chat** | **Alguien comenta** → `!quiet` → 0 s |

Crea otra regla y prueba `!hello !quiet`. **Ocultar mensaje** excluye el mensaje del feed, los puntos y las acciones. **Silenciar voz** omite solo la lectura. El mensaje sigue en TikTok.

## Prueba Stage Alerts en OBS {#stage}

<GuideWalkthrough ids="webPlugins webStageAlerts" />

<DocSteps>

1. En **Plugins**, busca en **Plugins web** **Stage Alerts** y pulsa **Instalar** o **Abrir**. Selecciona el primer proyecto, `stage-alerts`, o crea otro overlay para hacer pruebas.
2. **Regalo** → `¡Gracias {name} por {gift}!` → **Guardar overlay**
3. **Salida para OBS** → **Probar** → Prueba fuera de emisión. La alerta llegará a todas las fuentes conectadas.
4. Pulsa **Copiar URL del overlay** y pégala en una fuente de navegador de OBS. Repite la prueba con esa escena visible. Protege la URL. Si se filtra, pulsa **Rotar token** y actualiza la fuente o usa **Revocar token** para cortar el acceso.

</DocSteps>

<details>
<summary>Escuchar o filtrar por regla</summary>

Con un LIVE conectado, activa **Enviar eventos nuevos al overlay** para el evento elegido. Al editar el mensaje o cambiar el evento se desactiva la escucha. Para filtrar alertas, deja el interruptor apagado y vincula una acción **Mostrar alerta** a `Saludo`. Usa `main` para el primer proyecto o escribe el identificador del otro. En la acción usa la plantilla de saludo con llaves dobles.

</details>

## Si falta algo {#troubleshooting}

<GuideWalkthrough ids="webAccount webSettings" />

- **No aparece el canal.** Comprueba el usuario y que el creador esté en directo. Desconecta cualquier emisión activa en tu cuenta. Si alcanzas el límite de conexiones, espera un minuto antes de reintentar. Las salas que requieren una sesión de TikTok necesitan la [app de escritorio](installation.md).
- **Faltan cambios.** Abre el perfil guardado en la misma cuenta. Si otra pestaña cambió la copia en la nube, conserva el texto de tu borrador antes de recargar la versión nueva.
- **Instalación desactivada.** Los plugins nativos, los atajos globales, los archivos locales y las solicitudes HTTP salientes requieren soporte de escritorio. En **Plugins**, borra la búsqueda para ver las opciones de escritorio y el enlace de descarga. El acceso a **Automatizaciones** lleva a las acciones web integradas sin instalar plugins nativos.
