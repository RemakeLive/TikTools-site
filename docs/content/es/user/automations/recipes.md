---
title: "Adaptar recetas de automatización"
docId: "user.automations.recipes"
translationKey: "user.automations.recipes"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f3247a3a5a82cf8cbbde795d8e9c91bf16487b3698b10c065a75c58a45229ab7"
translationRevision: "6901d4f3c7339ba92742eab88916f2a16df545201b7b679f255ccedbb0c6ef18"
order: 30
---

# Adaptar recetas de automatización {#adapt-practical-automation-recipes}

## Pruébalo aquí {#goal-and-prerequisites}

[regla de registro](first-rule.md) → `core.log`

<DemoFrame scenario="automation" locale="es" panel="automation" title="Prueba el espacio de automatizaciones" />

## Reconocer un comando de chat {#match-a-chat-command}

<TourFrame id="automationEventChat" locale="es" title="Guía interactiva: Eventos de chat y comandos" />

**Alguien comenta** → **Plantillas…**

| Plantilla | Valor | Coincide | Se omite |
| --- | --- | --- | --- |
| **Comando específico** | `!hello` | `!HELLO Ana` | `/hello` |
| **Cualquier comando** | — | `/play` · `!help` | `! help` |
| **Prefijo de comando** | `/` | `/play` | `!play` |
| **Argumentos del comando** | `Blue` | `/play Blue Moon` | `/blue` |
| **El mensaje empieza por** | `!hel` | `!helper` | `/help` |

Para aceptar `hello` con cualquier prefijo admitido, usa esta condición → `live.chat` → `event.data.command` → `eq` → `hello`

```text
Hola {{ event.user.uniqueId }}
```

| Campo | `!HELLO Ana` |
| --- | --- |
| `event.data.prefix` | `!` |
| `event.data.command` | `hello` |
| `event.data.args` | `Ana` |

Tiempo de espera → 30 s por espectador

<details>
<summary>Argumentos y roles</summary>

Para un comando con argumentos, añade una segunda condición `event.data.args` distinto (`neq`) de un valor vacío, así el comando a secas sin argumentos no se dispara. Lee los argumentos en las plantillas de acción como <code v-pre>{{ event.data.args }}</code> — una regla de petición de canciones los pasa directamente a su acción de búsqueda, sin configuración de limpieza de prefijos. Las reglas antiguas que filtran `event.data.comment` con starts-with siguen funcionando igual.

Las reacciones solo para moderadores o suscriptores usan la misma regla de campo: añade `event.user.isModerator` o `event.user.isSubscriber` con `is-true`. Cualquiera de los dos campos puede ser `null` o estar ausente cuando la plataforma no informa ese rol, así que no uses `is-false` como una puerta fiable de «no es moderador» o «no es suscriptor» salvo que los eventos inspeccionados lleven explícitamente `false`.

</details>

## Elegir un operador de comparación {#choose-a-comparison-operator}

| Operador | Comparación | Letras |
| --- | --- | --- |
| `eq` | Igualdad exacta; numérica si ambos lados se leen como números | Distingue mayúsculas |
| `neq` | Igualdad invertida; con lista se lee «no es ninguno de» | Distingue mayúsculas |
| `in` | El valor completo iguala una entrada de la lista, ignorando espacios alrededor | No distingue mayúsculas |
| `contains` | Subcadena en cualquier parte del valor | No distingue mayúsculas |
| `starts-with` | Prefijo del valor | No distingue mayúsculas |
| `not-starts-with` | Prefijo ausente; con lista, todos los prefijos deben estar ausentes | No distingue mayúsculas |
| `gt` `gte` `lt` `lte` | Comparación numérica; nunca coincide con texto plano | — |
| `is-true` `is-false` | Estado booleano, no toma valor de comparación | — |

## Registrar un regalo que cumpla el umbral {#record-a-qualifying-gift}

<TourFrame id="automationEventGift" locale="es" title="Guía interactiva: Eventos de regalo" />

`live.gift` → `event.data.diamondCount` → `gte` → `10`

```text
Regalo {{ event.data.giftName }} de {{ event.user.uniqueId }}
```

Inspecciona primero los detalles reales. El valor en diamantes, las repeticiones y el indicador de finalización son campos distintos. Si necesitas reaccionar solo al finalizar, comprueba que llega `event.data.repeatEnd` y añade la condición booleana verdadera. Un filtro por nombre no garantiza una ejecución por combo terminado.

## Limitar una reacción compartida {#bound-a-shared-reaction}

<TourFrame id="automationEventSocial" locale="es" title="Guía interactiva: Eventos sociales" />

Crea un evento `live.follow` con espera global de `10` segundos. Vincula una acción de registro breve. Si dos espectadores siguen durante ese intervalo, la espera global puede omitir la segunda reacción. Usa el ámbito por usuario si cada espectador necesita un límite independiente.

## Comprueba la ejecución {#expected-result-and-status}

**Ejecuciones recientes**

| Entrada de prueba | Registro |
| --- | --- |
| `!hello` · `/HELLO` · `-Hello` | `hello` |
| `diamondCount = 9` | Sin coincidencia |
| `diamondCount = 10` | `live.gift` |

## Si algo falla {#recovery}

Si falla una receta, vuelve a una sola acción de registro, inspecciona los datos y simplifica temporalmente las condiciones. Evita quitar los límites durante una emisión concurrida. Las pruebas de audio, puntos, HTTP y plugins pueden producir efectos reales. Consulta [audio](../plugins/audio.md), [variables](variables.md) y [diagnósticos](../preferences/troubleshooting.md) antes de añadir esas dependencias.

<details>
<summary>Más opciones</summary>

Para varias acciones, ordena la lista y conserva el modo de todas las acciones cuando necesites cada paso. El modo aleatorio elige una acción; no ejecuta todos los pasos en orden aleatorio. Añade `core.delay` únicamente cuando los pasos posteriores deban esperar.

</details>

<TourFrame id="automationEventRoom" locale="es" title="Guía interactiva: Eventos de sala" />

<TourFrame id="automationActionHttp" locale="es" title="Guía interactiva: Acciones webhook (HTTP)" />

<TourFrame id="automationActionVars" locale="es" title="Guía interactiva: Variables en acciones" />
