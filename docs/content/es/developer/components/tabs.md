---
title: "Pestañas y barras"
docId: "developer.components.tabs"
translationKey: "developer.components.tabs"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "0ba4f7df9a5e1ce6eb584b7ee98c74e465c62950e4fd083ec7c5b0b975792f0f"
translationRevision: "0d53378d3570241b24000678674f38b023836634c24efd07e286f1c7e77aeb01"
---

# Pestañas y barras {#tabs-and-toolbars}

<span id="purpose"></span>

Cambia entre vistas relacionadas sin perder borradores. Etiqueta los grupos de pestañas y conserva acceso por teclado a sus comandos.

## Probar el ejemplo {#example}

Escribe un borrador distinto en cada pestaña. Vuelve a la primera y comprueba que el texto sigue ahí.

<DemoFrame scenario="settings" locale="es" route="/components/tabs" title="Ejemplo de Pestañas y barras" />

## Accesibilidad y recuperación {#accessibility}

Prueba con teclado y en una ventana estrecha. Si la vista se bloquea, reinicia la demo. [Todos los componentes](index.md)

## Detalles de operación {#operational-details}

El ejemplo conserva estado en el padre. Sort de tabla es modelo enlazado que ordena tres filas mediante computed; el encabezado cambia orden y selección conserva ID. Los editores de pestañas guardan borradores fuera del hijo con key: escribir, cambiar y volver conserva cada borrador. Pestaña/diálogo no los persisten. Elige estado padre, contenido montado o KeepAlive expresamente.

## Detalles de operación {#keyboard-contract}

Revisa [teclado, excepciones del diálogo y nombres/tooltip](../i18n-accessibility.md#operational-details). Comprueba foco inicial/retorno en el flujo completo, incluidos diálogos no cerrables y borradores desmontados.

## Código ejecutable {#source}

<<< @/../examples/tabs.vue

## API {#api}

<!--@include: @/../.generated/components/tabs.es.md-->
