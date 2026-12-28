---
title: "Configurar sonidos y voz"
docId: "user.plugins.audio"
translationKey: "user.plugins.audio"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "3c5d90feef0e789743684eb0541cfc22b343eb138cd247dfe1b74fcb8b286e9e"
translationRevision: "9a08f24ea8d5ccf1912dc78b2d94828361aa45149bfbd9600ce92cd841c48085"
order: 20
---

# Configurar sonidos y voz {#set-up-sounds-and-speech}

## Pruébalo aquí {#goal-and-prerequisites}

| Para probar | Abre |
| --- | --- |
| Navegador · TTS | [RemakeLive Studio en el navegador](../web-app.md#actions) |
| Escritorio | **Automatizaciones** → **Acciones** → **Nueva acción…** |

<TourFrame id="automationActionMedia" locale="es" title="Guía interactiva: Acciones de overlay y sonido" />

## Probar un sonido local {#test-a-local-sound}

| Ajuste | Ejemplo |
| --- | --- |
| **Acción** | Reproducir un sonido · `audio.play` |
| Volumen | `0.2` (0–1) |
| Solapamiento | `drop` |

<DocSteps>

1. Elige un archivo de audio local. Empieza con el volumen bajo.
2. Guarda y lee la configuración antes de pulsar **Probar**. La prueba puede producir sonido audible.
3. Escucha en el dispositivo previsto. Tras comprobar la reproducción local, vincula la acción a un evento con [filtro y espera](../automations/recipes.md) conservadores.

</DocSteps>

<details>
<summary>Más opciones</summary>

Elige la política de solapamiento: `allow` permite reproducción simultánea, `restart` reinicia el sonido y `drop` ignora una nueva instancia mientras ya se reproduce.

La acción conserva una referencia a la ruta del archivo. RemakeLive Studio no copia el audio a su base de datos. Mantén el archivo en esa ubicación e inclúyelo por separado cuando traslades o respaldes la configuración.

</details>

## Configurar voz opcional {#configure-optional-speech}

<TourFrame id="automationActionTts" locale="es" title="Guía interactiva: Acciones de voz (TTS)" />

<DocSteps>

1. [Plugins](index.md) → TTS
2. Revisa la dirección del servicio e inicia sesión si es necesario. Elige proveedor, idioma y voz del catálogo.
3. `Hola, Luna` → **Probar**

</DocSteps>

<details>
<summary>SonicBoom</summary>

En SonicBoom, la síntesis, la admisión a reproducción y la finalización audible son resultados distintos. Una respuesta en cola o iniciada no demuestra que alguien escuchara la frase. La voz clonada puede tardar más que la llegada de mensajes: revisa diagnósticos de cola y saturación y limita los eventos admitidos.

</details>

## Si algo falla {#expected-result-status-and-recovery}

- Sin sonido · revisa ruta del archivo, volumen y salida.
- TTS · comprueba el servicio y el catálogo de voces. Excluye texto privado y tokens de los informes.
- **Ejecuciones recientes** → [diagnósticos](../preferences/troubleshooting.md)

## Operaciones de línea de comandos {#command-line-operations}

<details>
<summary>Ver comandos y opciones</summary>

[referencia completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-media.es.md-->

</details>
