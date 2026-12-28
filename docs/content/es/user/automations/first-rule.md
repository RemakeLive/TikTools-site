---
title: "Crear tu primera regla de registro"
docId: "user.automations.first-rule"
translationKey: "user.automations.first-rule"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "203cadf46b86f16b12a4208cefe8093d11b1dc688bb8792f303a3646cf154b69"
translationRevision: "5f6bf4b125f2363eae7fe5a68362e89a9ba7b957aac949da3248428fbfab8fda"
order: 20
---

# Crear tu primera regla de registro {#create-your-first-logging-rule}

## Pruébalo aquí {#goal-and-prerequisites}

Para esta prueba vincula solo `core.log` y usa datos ficticios. El audio, HTTP y los plugins pueden causar efectos reales.

[la regla de saludo en la web](../web-app.md#profile)

<DemoFrame scenario="automation" locale="es" panel="automation" title="Explora las acciones y eventos de una automatización" />

## Crear la acción {#create-the-action}

<TourFrame id="automationActions" locale="es" title="Guía interactiva: Automatizaciones: acciones" />

<DocSteps>

1. **Automatizaciones** → **Acciones** → **Nueva acción…** → **Escribir en el registro** → `Comprobar chat`
2. Pega esta plantilla en el mensaje, guarda y activa la acción.

</DocSteps>

```text
Comprobar chat: {{ event.user.uniqueId }} dijo {{ event.data.comment }}
```

## Crear el evento {#create-the-event}

<TourFrame id="automationEvents" locale="es" title="Guía interactiva: Automatizaciones: eventos" />

<DocSteps>

1. **Eventos** → **Nuevo evento** → `Evento comprobar chat` → **Alguien comenta** → `Comprobar chat`
2. Tiempo de espera → 10 s · Global
3. **Guardar** → **Probar evento** → **Prueba (sin ejecutar)**
4. `event.data.command` → `eq` → `hello` → **Guardar** → Activar
5. **Comprueba un mensaje real.** Conecta a un [LIVE](../live/connections.md) donde tengas autorización para probar. Observa un mensaje nuevo `!hello` en el [feed](../live/feed.md) y consulta el historial cuando la espera permita ejecutarlo.

</DocSteps>

## Comprueba la ejecución {#expected-result-and-status}

**Ejecuciones recientes**

| Entrada de prueba | Registro |
| --- | --- |
| `!hello` | `Comprobar chat: ana dijo !hello` |
| `hello` | Sin coincidencia |

## Si algo falla {#recovery}

Si la muestra deja de coincidir tras añadir el filtro, su comentario puede ser distinto de `!hello`. Comprueba los campos reales, el perfil activo, la espera y los interruptores antes de repetir.

Al terminar, desactiva el evento. Después puedes [probar otras reglas](recipes.md).
