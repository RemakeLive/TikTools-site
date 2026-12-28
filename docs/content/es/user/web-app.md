---
title: "TikTools en el navegador"
docId: "user.start.web-app"
translationKey: "user.start.web-app"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "8cfbed36c06f147960a6669e04f909390419d18334026586d64d064f174f33b6"
translationRevision: "12adbf337dc6d6c284cfe6a757dd6939415e0bd90bbd9edc5e3ae869a3a60cb6"
order: 5
---

# TikTools en el navegador {#web-app}

Registra un saludo personalizado cuando alguien escriba `!hello` y prueba la lectura en voz alta (TTS), la moderación, los puntos extra o una alerta en OBS. Mantén abierta la pestaña de la app mientras se ejecutan las reglas. En **Ayuda → Guías y tutoriales** puedes seguir los pasos en pantalla.

Puedes [preparar la regla](#profile) y probar el ejemplo antes del directo. El saludo aparece en TikTools. No se publica ninguna respuesta en TikTok.

## Conecta un LIVE público {#connect}

<DocSteps>

1. Abre <a href="../../app/?locale=es" target="_blank" rel="noopener">TikTools web</a>. Inicia sesión o pulsa **Crear cuenta** con un correo y una contraseña de 8 a 128 caracteres. La [demo](first-live.md#connect) usa eventos ficticios. Con tu cuenta de TikTools accedes a tu propio espacio.
2. En **Conexiones**, busca un TikTok LIVE público y pulsa **Conectar** en la fila correcta. También puedes introducir el usuario del creador y pulsar **Conectar**. La búsqueda por sí sola no abre la conexión.
3. En **Feed en vivo**, verifica el canal, espera un comentario nuevo y selecciona al espectador para ver su actividad. Busca su usuario en **Puntos** y anota el saldo. Consulta **Analíticas** antes de desconectar. Al desconectar se borran los totales y las estadísticas de la sesión.

</DocSteps>

## Prepara un saludo {#profile}

1. Abre **Automatizaciones**. En el selector de perfiles, elige **Nuevo perfil…** y crea `Chat`. Solo se ejecutan los eventos y las acciones del perfil activo.
2. En **Variables**, pulsa **Añadir global**. Escribe `greeting` como clave, selecciona texto, introduce `Hola` y pulsa **Guardar globales**. Los perfiles comparten las globales. Evita guardar contraseñas o URL privadas en ellas.
3. Abre **Acciones → Nueva acción…** y elige **Escribir en el registro**. Llámala `Bienvenida`. Pega el siguiente mensaje, guarda y comprueba que la acción esté activa.

```text
{{ globals.greeting }} {{ event.user.nickname }}
```

## Filtra un comentario {#rule}

1. En **Eventos → Nuevo evento**, llama al evento `Saludo`, elige **Alguien comenta** y marca `Bienvenida`.
2. En las condiciones, abre **Plantillas… → Mensaje contiene texto**. Escribe `!hello`, aplica y guarda. También coincidirán mensajes más largos que contengan el comando.
3. En el editor del evento, usa el icono del matraz para abrir **Probar evento → Editar datos y accionar**. Pega el siguiente JSON en lugar del ejemplo y pulsa **Prueba (sin ejecutar)**. Busca `Hola Ana`. **Accionar evento real** puede reproducir voz o enviar alertas. Los eventos de prueba nunca cambian los saldos reales.

```json
{
  "type": "live.chat",
  "user": { "uniqueId": "ana", "nickname": "Ana" },
  "data": { "comment": "!hello" }
}
```

Activa el evento y pulsa **Confirmar cambio**. Pide a alguien que envíe `!hello` y luego `buen día`. En **Ejecuciones recientes** debe aparecer un saludo con su nombre solo por el primer mensaje. Si no aparece, revisa el perfil activo, los dos interruptores, la condición y el tiempo de espera.

## Prueba cada acción web por separado {#actions}

Crea cada acción en **Acciones**, guárdala y vincúlala en **Eventos**. Conserva la acción de registro para comparar. Deja desactivada la ejecución aleatoria. Desactiva cada prueba al terminar.

- **Leer en voz alta**. Usa la plantilla anterior y vincúlala a `Saludo`. Al recibir otro `!hello` se deben oír solo el saludo y el nombre. Comprueba que el dispositivo tenga una voz local y volumen suficiente. Permite el audio en la pestaña. Se leen los primeros 240 caracteres y caben tres mensajes entre el que suena y los que esperan.
- **Dar puntos extra**. Elige 10 puntos y vincula la acción a `Saludo`. Compara el saldo nuevo con el anterior más los puntos habituales del chat y el bono. Para evitar repeticiones, configura en el evento una espera de 30 segundos por espectador.
- **Moderar chat**. Crea otro evento **Alguien comenta** con la condición de texto `!quiet`, sin selección aleatoria y con espera cero. **Ocultar mensaje** excluye las coincidencias del feed de TikTools, de los puntos y de los efectos de todas las reglas. **Silenciar voz** solo impide la lectura. Con el saludo y la voz activos, prueba `!hello !quiet` y, tras la espera, `!hello`. El mensaje original sigue en TikTok.

## Prueba Stage Alerts en OBS {#stage}

1. En **Plugins**, busca en **Plugins web** **Stage Alerts** y pulsa **Instalar** o **Abrir**. Selecciona el primer proyecto, `stage-alerts`, o crea otro overlay para hacer pruebas.
2. Selecciona **Regalo**, escribe `¡Gracias {name} por {gift}!` y pulsa **Guardar overlay**. El plugin usa llaves simples en este campo. Espera a que cargue **Salida para OBS** y pulsa **Probar**. Hazlo fuera de emisión porque la alerta llegará a las fuentes conectadas al proyecto.
3. Pulsa **Copiar URL del overlay** y pégala en una fuente de navegador de OBS. Repite la prueba con esa escena visible. Protege la URL. Si se filtra, pulsa **Rotar token** y actualiza la fuente o usa **Revocar token** para cortar el acceso.
4. Con un LIVE conectado, activa **Enviar eventos nuevos al overlay** para el evento elegido. Al editar el mensaje o cambiar el evento se desactiva la escucha. Para filtrar alertas, deja el interruptor apagado y vincula una acción **Mostrar alerta** a `Saludo`. Usa `main` para el primer proyecto o escribe el identificador del otro. En la acción usa la plantilla de saludo con llaves dobles.

## Si falta algo {#troubleshooting}

- **No aparece el canal.** Comprueba el usuario y que el creador esté en directo. Desconecta cualquier emisión activa en tu cuenta. Si alcanzas el límite de conexiones, espera un minuto antes de reintentar. Las salas que requieren una sesión de TikTok necesitan la [app de escritorio](installation.md).
- **Faltan cambios.** Abre el perfil guardado en la misma cuenta. Si otra pestaña cambió la copia en la nube, conserva el texto de tu borrador antes de recargar la versión nueva.
- **Instalación desactivada.** Los plugins nativos, los atajos globales, los archivos locales y las solicitudes HTTP salientes requieren soporte de escritorio. En **Plugins**, borra la búsqueda para ver las opciones de escritorio y el enlace de descarga. El acceso a **Automatizaciones** lleva a las acciones web integradas sin instalar plugins nativos.
