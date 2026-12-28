---
title: "Organizar automatizaciones"
docId: "user.automations.index"
translationKey: "user.automations.index"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "1f8f6670792c055a2c33aa6693f40becd471405937ab612a36c300dadf4daffe"
translationRevision: "208a22804e7aafefcc360065d6792ae5929174c8489b47e9e6006971c13cfc3f"
order: 10
---

# Organizar automatizaciones {#organize-automations}

## Pruébalo aquí {#goal-and-prerequisites}

**Automatizaciones** → [primera regla de registro](first-rule.md)

<DemoFrame scenario="automation" locale="es" panel="automation" title="Prueba el espacio de automatizaciones" />

## Comprender la biblioteca {#understand-the-library}

| Para probar | Abre |
| --- | --- |
| **Acciones** | **Escribir en el registro** |
| **Eventos** | **Alguien comenta** → `core.log` |
| **Variables** | [Variables](variables.md) |
| [conexión LIVE](../live/connections.md) | **Ejecuciones recientes** |

Para esta prueba vincula solo `core.log` y usa datos ficticios. El audio, HTTP y los plugins pueden causar efectos reales.

<TourFrame id="automationFilters" locale="es" title="Guía interactiva: Filtros y condiciones" />

<TourFrame id="automationCooldowns" locale="es" title="Guía interactiva: Cooldowns y modos" />

<DocSteps>

1. Abre **Automatizaciones** y confirma el perfil activo antes de editar.
2. Elige un disparador admitido por el host. Añade filtros mediante el selector de campos correspondiente.
3. Define el tiempo de espera y su ámbito. Una espera global limita la regla entre todos los espectadores; una espera por usuario los controla por separado.
4. Vincula las acciones deseadas en orden. El modo normal ejecuta la lista elegida; el aleatorio selecciona una acción.
5. Guarda, revisa los cambios de definición que se muestren y activa explícitamente los registros deseados. Consulta el historial para comprobar nombre, resultado y error.

</DocSteps>

## Comprueba la ejecución {#expected-result-and-status}

Revisa ambos interruptores en el perfil activo. Activa los plugins necesarios antes de elegir sus disparadores.

**Cambios** → [comparación local](../cloud/changes.md)

## Si algo falla {#recovery}

Si no se ejecuta, comprueba perfil activo, interruptores, disparador, filtros, espera y acciones ausentes, en ese orden. Ante un conflicto de revisión, vuelve a leer la definición guardada y revísala. Evita sobrescribir a ciegas cambios ajenos. Exporta un [perfil](templates.md) conocido antes de modificaciones amplias.

## Detalles y límites {#operational-details}

Antes de cambiar perfil/importar, lee [activación por superficie](templates.md#operational-details). El cambio puede activar miembros deshabilitados individualmente. El cooldown vive en memoria, con máximo 24 horas; sin uniqueId los espectadores comparten ámbito anónimo. La tabla se vacía al alcanzar 8.192 claves: sobrecarga o reinicio pueden permitir ejecuciones adicionales. No es cuota durable ni garantía de replay.

<details>
<summary>Filtros y capturas</summary>

Toda comparación admite una lista de valores en lugar de un solo valor. La combinación predeterminada es «cualquiera»: la condición se cumple cuando al menos un valor coincide. Cambia el cuantificador a «todos» cuando todos los valores deban coincidir; con «no es» equivale a «no es ninguno». Una condición también puede nombrar un alias de captura: el valor ganador queda disponible para las plantillas de acción como <code v-pre>{{ match.&lt;alias&gt; }}</code> (o <code v-pre>{{ match.&lt;posición&gt; }}</code> sin alias). Debajo de las condiciones siempre obligatorias puedes añadir hasta cuatro **alternativas**: grupos cuyas condiciones deben cumplirse todas dentro del grupo, y basta con que un solo grupo se cumpla para que el evento se dispare.

</details>

## Operaciones de línea de comandos {#command-line-operations}

<details>
<summary>Ver comandos y opciones</summary>

[referencia completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-automation.es.md-->

<!--@include: @/../.generated/cli-domain-workflow.es.md-->

</details>
