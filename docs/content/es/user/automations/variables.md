---
title: "Reutilizar y revisar variables de ejecución"
docId: "user.automations.variables"
translationKey: "user.automations.variables"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e98f6217a2fb46322aa22f433059faa3aef32c2cc4b0750ec0c92257b363d9a5"
translationRevision: "c9d4d85c1b9b3bc9a819003e4b65fafe49a67f9aa7dba7a93d2de002e5d7cf16"
order: 40
---

# Reutilizar y revisar variables de ejecución {#reuse-and-review-runtime-variables}

## Pruébalo aquí {#goal-and-prerequisites}

**Automatizaciones** → **Variables**

<DemoFrame scenario="automation" locale="es" panel="automation" title="Prueba el espacio de automatizaciones" />

## Guardar un valor local {#save-a-local-value}

<TourFrame id="automationVariables" locale="es" title="Guía interactiva: Automatizaciones: variables" />

<DocSteps>

1. **Añadir global** → `showLabel` → `Programa de la tarde` → **Guardar globales**
2. **Acciones** → **Escribir en el registro** → **+** → **Insertar variable**

</DocSteps>

```text
{{ globals.showLabel }}: {{ event.user.uniqueId }}
```

Prueba una acción que solo escriba un registro para inspeccionar el texto. Cambia `showLabel`, guarda y repite. Las definiciones existentes pueden reutilizar el valor actualizado sin importar de nuevo una plantilla.

<details>
<summary>Claves y tipos</summary>

Añade una variable llamada `showLabel`. Las claves comienzan con letra o guion bajo y admiten letras, números, puntos y guiones, hasta `64` caracteres. Evita claves repetidas.

Si está disponible la edición tipada, elige texto e introduce `Programa de la tarde`. También se admiten número, booleano, lista y secreto. Las listas utilizan un arreglo JSON de cadenas, como `["rojo", "azul"]`.

</details>

<details>
<summary>Parámetros y capturas</summary>

Los `params` se sustituyen al aplicar una plantilla; los `globals` se leen durante la ejecución. Una clave ausente produce texto vacío: verifica su escritura antes de usarla como destino o identificador. Las sugerencias del campo ofrecen rutas de evento apropiadas para el disparador.

Las condiciones también pueden publicar valores por coincidencia. Cuando un filtro declara un alias de captura, el valor que lo satisfizo queda disponible mientras se renderizan las acciones del evento como <code v-pre>{{ match.&lt;alias&gt; }}</code> (o <code v-pre>{{ match.&lt;posición&gt; }}</code> sin alias). Por ejemplo, una condición «empieza por» sobre el comentario con el alias `prefix` permite que una acción de registro imprima <code v-pre>{{ match.prefix }}</code>. Las capturas son texto plano acotado, solo las producen los filtros y las alternativas que realmente coincidieron, y no cambian las claves de cooldown.

</details>

## Revisar cambios de Cloud por separado {#review-cloud-changes-separately}

Los valores secretos o bloqueados se ocultan en las comparaciones y no pueden enviarse mediante esta ruta. No conviertas un secreto en texto ordinario para evitar el bloqueo.

## Si algo falla {#expected-result-status-and-recovery}

Están disponibles las variables locales y el intercambio revisado según capacidades; guardar localmente nunca sube datos automáticamente. Las claves o valores inválidos y las revisiones antiguas bloquean el guardado. Corrige el campo señalado o vuelve a cargar antes de repetir. Para fallos de sesión, consulta [cuenta de Cloud](../cloud/account.md); para comparaciones, [Cambios](../cloud/changes.md).

## Operaciones de línea de comandos {#command-line-operations}

<details>
<summary>Ver comandos y opciones</summary>

[referencia completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-globals.es.md-->

</details>
