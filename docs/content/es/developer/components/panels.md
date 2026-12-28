---
title: "Paneles y diálogos"
docId: "developer.components.panels"
translationKey: "developer.components.panels"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6d16ca19d817adfed70e68c5a354940a1d4c9ece7f63ac7c658d2acc0f9a29d8"
translationRevision: "ab6dc127e1b389ccf078eeb83e7098758c45d60a31ddee614a43499b7da61955"
---

# Paneles y diálogos {#panels-and-dialogs}

<span id="purpose"></span>

Usa un panel para contenido relacionado y un diálogo para una tarea explícita. Los diálogos contienen el foco y manejan Escape nativamente.

## Probar el ejemplo {#example}

Abre el diálogo desde el panel. Pulsa <kbd>Tab</kbd> y comprueba que el foco se mantiene dentro hasta que lo cierres.

<DemoFrame scenario="settings" locale="es" route="/components/panels" title="Ejemplo de Paneles y diálogos" />

## Accesibilidad y recuperación {#accessibility}

Prueba con teclado y en una ventana estrecha. Si la vista se bloquea, reinicia la demo. [Todos los componentes](index.md)

## Detalles de operación {#keyboard-contract}

Revisa [teclado, excepciones del diálogo y nombres/tooltip](../i18n-accessibility.md#operational-details). Comprueba foco inicial/retorno en el flujo completo, incluidos diálogos no cerrables y borradores desmontados.

## Código ejecutable {#source}

<<< @/../examples/panels.vue

## API {#api}

<!--@include: @/../.generated/components/panels.es.md-->
